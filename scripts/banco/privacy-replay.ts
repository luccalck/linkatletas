import { readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import type { Pool } from 'pg'
import { z } from 'zod'
import { createPool, transaction, userTransaction } from '../../server/db/pool.js'
import { migrate } from '../../server/db/migrate.js'
import { eraseAccount } from '../../server/modules/privacy/account-erasure.js'
import { queuePrivacyMediaCleanup, completePrivacyRequests, processPrivacyMediaCleanup } from '../../server/modules/privacy/media-cleanup.js'
import { decryptPrivate, encryptPrivate } from '../../server/shared/crypto.js'
import { isolatedStorage } from './neon-backup-objects.js'
import { required, restoreDatabase } from './neon-backup-shared.js'

const date = z.iso.datetime({ offset: true })
const change = z.object({
  user_id: z.uuid(),
  occurred_at: date,
  kind: z.enum(['account', 'performance', 'health', 'location']),
})
const journal = z.object({
  snapshotAt: date,
  observedThrough: date,
  changes: z.array(change),
})
type Journal = z.infer<typeof journal>

export async function collectPrivacyReplay(source: Pool, snapshot: string, verifiedThrough?: string) {
  const snapshotAt = date.parse(snapshot)
  return transaction(source, async (db) => {
    await db.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY')
    const { rows: [checkpoint] } = await db.query<{ observed: Date }>('SELECT now() AS observed')
    const observedThrough = verifiedThrough ? date.parse(verifiedThrough) : checkpoint.observed.toISOString()
    const observedTime = Date.parse(observedThrough)
    if (Date.parse(snapshotAt) > observedTime || observedTime > checkpoint.observed.getTime())
      throw new Error('Janela de privacidade fora do intervalo observado na origem.')
    const { rows } = await db.query<{ user_id: string; occurred_at: Date; kind: string }>(
      `SELECT id AS user_id,disabled_at AS occurred_at,'account' AS kind
         FROM users WHERE disabled_at>=$1 AND disabled_at<=$2
       UNION ALL
       SELECT user_id,created_at,purpose FROM consent_history
         WHERE user_id IS NOT NULL AND granted=false AND purpose IN ('health','performance','location')
           AND created_at>=$1 AND created_at<=$2
       ORDER BY occurred_at,user_id,kind`,
      [snapshotAt, observedThrough],
    )
    return journal.parse({
      snapshotAt,
      observedThrough,
      changes: rows.map((row) => ({ ...row, occurred_at: row.occurred_at.toISOString() })),
    })
  })
}

export async function applyPrivacyReplay(target: Pool, input: Journal, snapshot: string, cutoff: string) {
  const data = journal.parse(input)
  const snapshotTime = Date.parse(date.parse(snapshot))
  const cutoffTime = Date.parse(date.parse(cutoff))
  if (Date.parse(data.snapshotAt) !== snapshotTime || cutoffTime < snapshotTime ||
      Date.parse(data.observedThrough) < cutoffTime)
    throw new Error('Registro nao cobre o snapshot e o ponto de corte exigido.')
  if (data.changes.some((entry) => {
    const timestamp = Date.parse(entry.occurred_at)
    return timestamp < snapshotTime || timestamp > Date.parse(data.observedThrough)
  })) throw new Error('Registro de privacidade fora da janela declarada.')
  const owners = new Map<string, Set<z.infer<typeof change>['kind']>>()
  for (const entry of data.changes) {
    const kinds = owners.get(entry.user_id) ?? new Set()
    kinds.add(entry.kind)
    owners.set(entry.user_id, kinds)
  }
  for (const [userId, kinds] of owners) {
    await userTransaction(target, userId, async (db) => {
      const found = await db.query(
        'SELECT 1 FROM users WHERE id=$1 AND disabled_at IS NULL FOR UPDATE',
        [userId],
      )
      if (!found.rowCount) return
      if (kinds.has('account')) {
        const { rows } = await db.query<{ id: string }>(
          "INSERT INTO privacy_requests(user_id,status) VALUES($1,'pending') RETURNING id",
          [userId],
        )
        await eraseAccount(db, userId, rows[0].id)
        return
      }
      for (const purpose of ['health', 'performance', 'location'] as const) {
        if (!kinds.has(purpose)) continue
        await db.query(
          'UPDATE consents SET granted=false,updated_at=now(),map_lat=NULL,map_lon=NULL WHERE user_id=$1 AND purpose=$2',
          [userId, purpose],
        )
        if (purpose === 'health')
          await db.query('DELETE FROM private_health WHERE user_id=$1', [userId])
        if (purpose === 'performance')
          await queuePrivacyMediaCleanup(db, userId, { purpose })
      }
    })
  }
  return owners.size
}

async function main() {
  const [operation, file, snapshot, cutoff] = process.argv.slice(2)
  if (!file || !snapshot || (operation !== 'export' && operation !== 'apply'))
    throw new Error('Uso: privacy-replay.ts export|apply arquivo snapshot-ISO [corte-ISO]')
  if (operation === 'export') {
    const source = createPool(required('PRIVACY_REPLAY_SOURCE_URL'))
    try {
      const data = await collectPrivacyReplay(source, snapshot, cutoff)
      await writeFile(file, encryptPrivate(JSON.stringify(data)), { flag: 'wx' })
      console.log(JSON.stringify({ observedThrough: data.observedThrough, changes: data.changes.length }))
    } finally {
      await source.end()
    }
    return
  }
  if (!cutoff) throw new Error('Informe o ponto de corte antes da reabertura.')
  const data = journal.parse(JSON.parse(decryptPrivate(await readFile(file, 'utf8'))))
  const url = restoreDatabase(required('NEON_BACKUP_RESTORE_URL'))
  const target = createPool(url.toString())
  const storage = isolatedStorage()
  try {
    await migrate(target)
    const affected = await applyPrivacyReplay(target, data, snapshot, cutoff)
    let result
    do {
      result = await processPrivacyMediaCleanup(target, () => isolatedStorage().client, storage.bucket)
      if (result.deferred) throw new Error('Limpeza pendente. Mantenha o ambiente isolado e reexecute.')
    } while (result.removed)
    const pending = await target.query('SELECT 1 FROM privacy_media_cleanup LIMIT 1')
    if (pending.rowCount) throw new Error('Limpeza aguardando nova tentativa. Ambiente ainda isolado.')
    await completePrivacyRequests(target)
    console.log(JSON.stringify({ readyForReview: true, affected }))
  } finally {
    await target.end()
    storage.client.destroy()
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  await main()
