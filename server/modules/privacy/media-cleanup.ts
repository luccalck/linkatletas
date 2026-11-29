import { DeleteObjectCommand, type S3Client } from '@aws-sdk/client-s3'
import type { Pool, PoolClient } from 'pg'
import { transaction } from '../../db/pool.js'

export async function queuePrivacyMediaCleanup(
  db: PoolClient,
  ownerId: string,
  scope: { purpose: 'performance' } | { requestId: string },
) {
  const purpose = 'purpose' in scope ? scope.purpose : null
  const requestId = 'requestId' in scope ? scope.requestId : null
  const media = await db.query<{ id: string; object_key: string }>(
    `UPDATE media SET deleted_at=now(),name='Arquivo eliminado',
       encrypted_alternative=NULL,encrypted_captions=NULL
     WHERE owner_id=$1 AND deleted_at IS NULL AND ($2::text IS NULL OR purpose=$2)
     RETURNING id,object_key`,
    [ownerId, purpose],
  )
  const uploads = await db.query<{ id: string; parts: number }>(
    `DELETE FROM media_uploads WHERE owner_id=$1 AND ($2::text IS NULL OR purpose=$2)
     RETURNING id,parts`,
    [ownerId, purpose],
  )
  const keys = [
    ...media.rows.map((row) => row.object_key),
    ...uploads.rows.flatMap(({ id, parts }) =>
      Array.from({ length: parts }, (_, part) => `uploads/${id}/${part}`),
    ),
  ]
  if (keys.length) {
    await db.query(
      `INSERT INTO privacy_media_cleanup(object_key,owner_id,request_id)
       SELECT object_key,$1,$2 FROM unnest($3::text[]) AS object_key
       ON CONFLICT (object_key) DO NOTHING`,
      [ownerId, requestId, keys],
    )
  }
  if (media.rows.length) {
    await db.query('DELETE FROM media_feedback WHERE media_id=ANY($1::uuid[])', [
      media.rows.map((row) => row.id),
    ])
  }
  if (requestId) {
    await db.query(
      'UPDATE privacy_media_cleanup SET request_id=$2 WHERE owner_id=$1 AND request_id IS NULL',
      [ownerId, requestId],
    )
  }
}

export async function processPrivacyMediaCleanup(
  pool: Pool,
  storage: () => S3Client,
  bucket: string,
  ownerId?: string,
) {
  return transaction(pool, async (db) => {
    const { rows } = await db.query<{ object_key: string }>(
      `SELECT object_key FROM privacy_media_cleanup
       WHERE next_attempt_at<=now() AND ($1::uuid IS NULL OR owner_id=$1)
       ORDER BY next_attempt_at,object_key LIMIT 25 FOR UPDATE SKIP LOCKED`,
      [ownerId ?? null],
    )
    if (!rows.length) return { removed: 0, deferred: 0 }
    const client = storage()
    try {
      const results = await Promise.allSettled(rows.map(({ object_key }) =>
        client.send(new DeleteObjectCommand({ Bucket: bucket, Key: object_key }), {
          abortSignal: AbortSignal.timeout(12_000),
        }),
      ))
      const removed = rows.filter((_, index) => results[index].status === 'fulfilled')
      const deferred = rows.filter((_, index) => results[index].status === 'rejected')
      await db.query('DELETE FROM privacy_media_cleanup WHERE object_key=ANY($1::text[])', [
        removed.map((row) => row.object_key),
      ])
      await db.query(
        `UPDATE privacy_media_cleanup SET attempts=attempts+1,next_attempt_at=
           now()+make_interval(mins=>LEAST(60, 1 << LEAST(attempts,6)))
         WHERE object_key=ANY($1::text[])`,
        [deferred.map((row) => row.object_key)],
      )
      return { removed: removed.length, deferred: deferred.length }
    } finally {
      client.destroy()
    }
  })
}

export async function completePrivacyRequests(pool: Pool, ownerId?: string) {
  await pool.query(
    `UPDATE privacy_requests p SET status='completed',completed_at=now()
     WHERE p.status='pending' AND ($1::uuid IS NULL OR p.user_id=$1)
       AND EXISTS (SELECT 1 FROM users u WHERE u.id=p.user_id AND u.disabled_at IS NOT NULL)
       AND NOT EXISTS (SELECT 1 FROM privacy_media_cleanup c WHERE c.request_id=p.id)`,
    [ownerId ?? null],
  )
}
