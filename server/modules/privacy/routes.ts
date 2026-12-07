import type { FastifyInstance } from 'fastify'
import type { Pool, PoolClient } from 'pg'
import { z } from 'zod'
import { transaction, userTransaction } from '../../db/pool.js'
import { fail } from '../../shared/errors.js'
import {
  requireUser,
  newToken,
  tokenHash,
  hashPassword,
  verifyPassword,
} from '../../shared/security.js'
import { encryptPrivate, decryptPrivate } from '../../shared/crypto.js'
import {
  drainMailDeliveries,
  queueMail,
  scheduleMailDelivery,
} from '../../services/mail.js'
import { bodySchema } from '../../shared/validation.js'
import { COOKIE } from '../accounts/auth.js'
import { mediaBucket, mediaStorage } from '../media/routes.js'
import { eraseAccount } from './account-erasure.js'
import { completePrivacyRequests, processPrivacyMediaCleanup, queuePrivacyMediaCleanup } from './media-cleanup.js'
import {
  PRIVACY_POLICY_DOCUMENT,
  PRIVACY_POLICY_SUMMARY,
  TERMS_OF_SERVICE_DOCUMENT,
} from '../../../shared/legal.js'

export const privacyPolicy = PRIVACY_POLICY_SUMMARY
export const termsOfService = TERMS_OF_SERVICE_DOCUMENT
const consent = z
  .object({
    purpose: z.enum(['performance', 'health', 'communications', 'location']),
    granted: z.boolean(),
  })
  .strict()
const password = z.string().min(8).max(128)
async function accountLock(client: PoolClient, userId: string, exclusive = false) {
  const account = await client.query(
    `SELECT 1 FROM users WHERE id=$1 AND disabled_at IS NULL FOR ${exclusive ? 'UPDATE' : 'SHARE'}`,
    [userId],
  )
  if (!account.rowCount)
    fail(401, 'UNAUTHENTICATED', 'Esta conta foi encerrada.')
}

async function recordRequest(db: PoolClient, userId: string, status: 'pending' | 'retained-financial') {
  const existing = await db.query<{ id: string }>(
    `SELECT id FROM privacy_requests WHERE user_id=$1 AND status IN ('pending','retained-financial')
     ORDER BY requested_at DESC LIMIT 1`,
    [userId],
  )
  if (existing.rows[0]) {
    await db.query(
      'UPDATE privacy_requests SET status=$2,completed_at=NULL WHERE id=$1',
      [existing.rows[0].id, status],
    )
    return existing.rows[0].id
  }
  const { rows } = await db.query<{ id: string }>(
    'INSERT INTO privacy_requests(user_id,status) VALUES($1,$2) RETURNING id',
    [userId, status],
  )
  return rows[0].id
}
export async function platformRoutes(
  app: FastifyInstance,
  pool: Pool,
  secure = false,
) {
  app.addHook('onClose', async () => drainMailDeliveries(pool))
  const schema = { tags: ['Conta e privacidade'] }
  const forgot = z.object({ email: z.email().max(254) }).strict()
  for (const prefix of ['/auth', '/auth/native']) {
    app.post(
      `${prefix}/forgot-password`,
      {
        config: { rateLimit: { max: 5, timeWindow: '1 minute' } },
        schema: { ...schema, security: [], body: bodySchema(forgot) },
      },
      async (req) => {
        const input = forgot.parse(req.body)
        const token = newToken()
        const mailId = await transaction(pool, async (client) => {
          const { rows } = await client.query(
            'SELECT id,email FROM users WHERE email=$1 AND disabled_at IS NULL FOR UPDATE',
            [input.email.trim().toLowerCase()],
          )
          if (!rows[0]) return
          await client.query('DELETE FROM password_resets WHERE user_id=$1', [
            rows[0].id,
          ])
          const created = await client.query<{ expires_at: Date }>(
            "INSERT INTO password_resets(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '30 minutes') RETURNING expires_at",
            [tokenHash(token), rows[0].id],
          )
          return queueMail(
            client,
            rows[0].id,
            rows[0].email,
            'Recuperação de acesso — LinkAtletas',
            `Abra ${process.env.APP_ORIGIN || 'http://localhost:5173'}/redefinir-senha#token=${token}\nO link expira em 30 minutos e só pode ser usado uma vez. Se não solicitou, ignore esta mensagem.`,
            { tokenHash: tokenHash(token), expiresAt: created.rows[0].expires_at },
          )
        })
        if (mailId)
          scheduleMailDelivery(pool, mailId, () =>
            req.log.warn('Entrega de email adiada para o cron.'),
          )
        return {
          ok: true,
          message:
            'Se a conta existir, enviaremos as instruções de recuperação.',
        }
      },
    )
    const reset = z
      .object({ token: z.string().regex(/^[a-f0-9]{64}$/), password })
      .strict()
    app.post(
      `${prefix}/reset-password`,
      {
        config: { rateLimit: { max: 10, timeWindow: '1 minute' } },
        schema: { ...schema, security: [], body: bodySchema(reset) },
      },
      async (req, reply) => {
        const input = reset.parse(req.body),
          hash = await hashPassword(input.password)
        const mailId = await transaction(pool, async (client) => {
          await client.query(
            'SELECT id FROM users WHERE id=(SELECT user_id FROM password_resets WHERE token_hash=$1) AND disabled_at IS NULL FOR UPDATE',
            [tokenHash(input.token)],
          )
          const { rows } = await client.query(
            'SELECT r.user_id,u.email FROM password_resets r JOIN users u ON u.id=r.user_id WHERE token_hash=$1 AND used_at IS NULL AND expires_at>clock_timestamp() AND u.disabled_at IS NULL FOR UPDATE OF r',
            [tokenHash(input.token)],
          )
          if (!rows[0])
            fail(
              400,
              'INVALID_RESET',
              'Link inválido, expirado ou já utilizado.',
            )
          await client.query(
            'UPDATE password_resets SET used_at=now() WHERE token_hash=$1',
            [tokenHash(input.token)],
          )
          await client.query('UPDATE users SET password_hash=$1 WHERE id=$2', [
            hash,
            rows[0].user_id,
          ])
          await client.query('DELETE FROM sessions WHERE user_id=$1', [
            rows[0].user_id,
          ])
          return queueMail(
            client,
            rows[0].user_id,
            rows[0].email,
            'Senha alterada — LinkAtletas',
            'Sua senha foi alterada. Todas as sessões anteriores foram encerradas. Se não reconhece esta alteração, contate o responsável pelo projeto.',
          )
        })
        if (prefix === '/auth' && typeof reply.clearCookie === 'function')
          reply.clearCookie(COOKIE, {
            path: '/',
            httpOnly: true,
            sameSite: 'lax',
            secure,
          })
        scheduleMailDelivery(pool, mailId, () =>
          req.log.warn('Entrega de email adiada para o cron.'),
        )
        return { ok: true }
      },
    )
  }
  app.get(
    '/privacy/policy',
    { schema: { ...schema, security: [] } },
    async () => ({
      policy: privacyPolicy,
      document: PRIVACY_POLICY_DOCUMENT,
      terms: termsOfService,
    }),
  )
  app.get(
    '/privacy/terms',
    { schema: { ...schema, security: [] } },
    async () => ({ terms: termsOfService }),
  )
  app.get('/privacy/consents', { schema }, async (req) => {
    const user = requireUser(req)
    return {
      consents: (
        await pool.query(
          'SELECT purpose,granted,version,updated_at AS "updatedAt" FROM consents WHERE user_id=$1',
          [user.id],
        )
      ).rows,
    }
  })
  app.put(
    '/privacy/consents',
    { schema: { ...schema, body: bodySchema(consent) } },
    async (req) => {
      const user = requireUser(req),
        input = consent.parse(req.body)
      if (input.purpose === 'location' && user.role !== 'coach')
        fail(403, 'FORBIDDEN', 'O compartilhamento de regiao esta disponivel para treinadores.')
      await userTransaction(pool, user.id, async (client) => {
        await accountLock(client, user.id, input.purpose === 'performance')
        if (input.purpose === 'performance') {
          const previous = await client.query(
            "SELECT 1 FROM consents WHERE user_id=$1 AND purpose='performance' AND granted=true",
            [user.id],
          )
          if (!input.granted || !previous.rowCount)
            await queuePrivacyMediaCleanup(client, user.id, { purpose: 'performance' })
        }
        await client.query(
          `INSERT INTO consents(user_id,purpose,granted,version) VALUES($1,$2,$3,$4)
           ON CONFLICT(user_id,purpose) DO UPDATE SET granted=EXCLUDED.granted,version=EXCLUDED.version,updated_at=now(),
           map_lat=CASE WHEN EXCLUDED.granted THEN consents.map_lat END,
           map_lon=CASE WHEN EXCLUDED.granted THEN consents.map_lon END`,
          [user.id, input.purpose, input.granted, privacyPolicy.version],
        )
        await client.query(
          'INSERT INTO consent_history(user_id,purpose,granted,version) VALUES($1,$2,$3,$4)',
          [user.id, input.purpose, input.granted, privacyPolicy.version],
        )
        if (!input.granted && input.purpose === 'health')
          await client.query('DELETE FROM private_health WHERE user_id=$1', [
            user.id,
          ])
      })
      if (!input.granted && input.purpose === 'performance')
        await processPrivacyMediaCleanup(pool, mediaStorage, mediaBucket(), user.id)
          .catch(() => req.log.warn('Limpeza de midia adiada para as tarefas agendadas.'))
      return {
        consents: (
          await pool.query(
            'SELECT purpose,granted,version,updated_at AS "updatedAt" FROM consents WHERE user_id=$1',
            [user.id],
          )
        ).rows,
      }
    },
  )
  const health = z
    .object({
      notes: z.string().max(4000),
      heightCm: z.number().min(30).max(300).optional(),
      weightKg: z.number().min(1).max(700).optional(),
    })
    .strict()
  app.get('/privacy/health', { schema }, async (req) => {
    const user = requireUser(req),
      { rows } = await userTransaction(pool, user.id, (client) =>
        client.query('SELECT encrypted_data FROM private_health WHERE user_id=$1', [
          user.id,
        ]),
      )
    return {
      health: rows[0]
        ? JSON.parse(decryptPrivate(rows[0].encrypted_data))
        : null,
    }
  })
  app.put(
    '/privacy/health',
    { schema: { ...schema, body: bodySchema(health) } },
    async (req) => {
      const user = requireUser(req),
        input = health.parse(req.body)
      await userTransaction(pool, user.id, async (client) => {
        await accountLock(client, user.id)
        const { rows } = await client.query(
          "SELECT 1 FROM consents WHERE user_id=$1 AND purpose='health' AND granted=true FOR SHARE",
          [user.id],
        )
        if (!rows[0])
          fail(
            403,
            'CONSENT_REQUIRED',
            'Conceda consentimento de saúde antes de registrar os dados.',
          )
        await client.query(
          'INSERT INTO private_health(user_id,encrypted_data) VALUES($1,$2) ON CONFLICT(user_id) DO UPDATE SET encrypted_data=EXCLUDED.encrypted_data,updated_at=now()',
          [user.id, encryptPrivate(JSON.stringify(input))],
        )
      })
      return { health: input }
    },
  )
  app.get('/privacy/export', { schema }, async (req) => {
    const user = requireUser(req)
    const profile = (
      await pool.query('SELECT * FROM profiles WHERE user_id=$1', [user.id])
    ).rows[0]
    const verifications = (
      await pool.query(
        'SELECT id,cref,qualification,evidence,document_id,status,reason,source,reviewed_at,expires_at,submitted_at FROM verifications WHERE coach_id=$1 ORDER BY submitted_at DESC',
        [user.id],
      )
    ).rows
    const contracts = (
      await pool.query(
        'SELECT * FROM contracts WHERE athlete_id=$1 OR coach_id=$1',
        [user.id],
      )
    ).rows
    const workouts = (
      await pool.query(
        `SELECT w.* FROM workouts w JOIN contracts c ON c.id=w.contract_id WHERE c.coach_id=$1 OR (c.athlete_id=$1 AND w.status='published')`,
        [user.id],
      )
    ).rows
    const executions = (
      await pool.query(
        'SELECT e.* FROM executions e JOIN workouts w ON w.id=e.workout_id JOIN contracts c ON c.id=w.contract_id WHERE c.athlete_id=$1',
        [user.id],
      )
    ).rows.map((row) => ({
      ...row,
      ...(row.private_payload
        ? JSON.parse(decryptPrivate(row.private_payload))
        : {}),
      private_payload: undefined,
    }))
    const health = (
      await userTransaction(pool, user.id, (client) =>
        client.query('SELECT encrypted_data FROM private_health WHERE user_id=$1', [
          user.id,
        ]),
      )
    ).rows[0]
    const consents = (
      await pool.query(
        `SELECT purpose,granted,version,updated_at,map_lat::float8,map_lon::float8
         FROM consents WHERE user_id=$1`,
        [user.id],
      )
    ).rows
    const media = (
      await pool.query(
        'SELECT id,purpose,resource_id,name,mime_type,size,created_at FROM media WHERE owner_id=$1 AND deleted_at IS NULL',
        [user.id],
      )
    ).rows.map((row) => ({ ...row, downloadPath: `/api/media/${row.id}/content` }))
    const mediaFeedback = (
      await pool.query(
        'SELECT mf.id,mf.media_id,mf.author_id,mf.encrypted_text,mf.created_at FROM media_feedback mf JOIN media m ON m.id=mf.media_id WHERE m.deleted_at IS NULL AND (mf.author_id=$1 OR m.owner_id=$1) ORDER BY mf.created_at ASC',
        [user.id],
      )
    ).rows.map((row) => ({
      ...row,
      text: decryptPrivate(row.encrypted_text),
      encrypted_text: undefined,
    }))
    const messages = (
      await pool.query(
        'SELECT id,contract_id,sender_id,body_ciphertext,created_at FROM messages WHERE sender_id=$1',
        [user.id],
      )
    ).rows.map((row) => ({
      ...row,
      text: decryptPrivate(row.body_ciphertext),
      body_ciphertext: undefined,
    }))
    const reviews = (
      await pool.query('SELECT * FROM reviews WHERE athlete_id=$1', [user.id])
    ).rows
    const consultations = (
      await pool.query(
        'SELECT a.* FROM consultations a JOIN contracts c ON c.id=a.contract_id WHERE c.athlete_id=$1 OR c.coach_id=$1',
        [user.id],
      )
    ).rows.map((row) => ({
      ...row,
      description: decryptPrivate(row.description_ciphertext),
      description_ciphertext: undefined,
    }))
    const notifications = (
      await pool.query('SELECT * FROM notifications WHERE user_id=$1', [
        user.id,
      ])
    ).rows
    const subscriptions = (
      await pool.query(
        'SELECT s.id,s.contract_id,s.plan_name,s.amount_cents,s.environment,s.state,s.paid_until,s.created_at FROM billing_subscriptions s JOIN contracts c ON c.id=s.contract_id WHERE c.athlete_id=$1 OR c.coach_id=$1',
        [user.id],
      )
    ).rows
    const payments = (
      await pool.query(
        'SELECT p.id,p.subscription_id,p.amount_cents,p.net_cents,p.status,p.paid_at,p.due_date,p.coach_share_cents,p.platform_share_cents FROM billing_payments p JOIN billing_subscriptions s ON s.id=p.subscription_id JOIN contracts c ON c.id=s.contract_id WHERE c.athlete_id=$1 OR c.coach_id=$1',
        [user.id],
      )
    ).rows
    const wallet =
      (
        await pool.query(
          'SELECT wallet_id,updated_at FROM billing_wallets WHERE coach_id=$1',
          [user.id],
        )
      ).rows[0] || null
    const plan =
      (
        await pool.query(
          'SELECT name,amount_cents,active FROM billing_plans WHERE coach_id=$1',
          [user.id],
        )
      ).rows[0] || null
    const reviewReplies = (
      await pool.query(
        'SELECT id,reply,replied_at FROM reviews WHERE coach_id=$1 AND reply IS NOT NULL',
        [user.id],
      )
    ).rows
    const reviewReports = (
      await pool.query(
        'SELECT review_id,reason,created_at FROM review_reports WHERE reporter_id=$1 ORDER BY created_at',
        [user.id],
      )
    ).rows
    const consentHistory = (
      await pool.query(
        'SELECT purpose,granted,version,created_at FROM consent_history WHERE user_id=$1',
        [user.id],
      )
    ).rows
    return {
      exportedAt: new Date().toISOString(),
      user,
      profile,
      verifications,
      contracts,
      workouts,
      executions,
      health: health ? JSON.parse(decryptPrivate(health.encrypted_data)) : null,
      consents,
      consentHistory,
      media,
      mediaFeedback,
      messages,
      reviews,
      reviewReplies,
      reviewReports,
      consultations,
      notifications,
      financial: { subscriptions, payments, wallet, plan },
    }
  })
  app.post(
    '/privacy/delete',
    {
      schema: { ...schema, body: bodySchema(z.object({ password }).strict()) },
    },
    async (req, reply) => {
      const user = requireUser(req),
        input = z.object({ password }).strict().parse(req.body)
      const outcome = await userTransaction(pool, user.id, async (client) => {
        // Lock the account before the final financial check. Checkout/media/session creation share this lock.
        const account = (
          await client.query(
            'SELECT password_hash FROM users WHERE id=$1 AND disabled_at IS NULL FOR UPDATE',
            [user.id],
          )
        ).rows[0]
        if (
          !account ||
          !(await verifyPassword(input.password, account.password_hash))
        )
          fail(401, 'INVALID_CREDENTIALS', 'Confirme sua senha atual.')
        const financial = (
          await client.query(
            "SELECT 1 FROM billing_subscriptions s JOIN contracts c ON c.id=s.contract_id WHERE (c.athlete_id=$1 OR c.coach_id=$1) AND s.state<>'ended' LIMIT 1",
            [user.id],
          )
        ).rowCount
        if (financial) {
          await recordRequest(client, user.id, 'retained-financial')
          return 'retained-financial' as const
        }
        const requestId = await recordRequest(client, user.id, 'pending')
        await eraseAccount(client, user.id, requestId)
        return 'accepted' as const
      })
      if (outcome === 'retained-financial')
        fail(
          409,
          'FINANCIAL_RETENTION',
          'Encerre e concilie suas assinaturas antes de excluir a conta.',
        )
      await processPrivacyMediaCleanup(pool, mediaStorage, mediaBucket(), user.id)
        .catch(() => req.log.warn('Limpeza de midia adiada para as tarefas agendadas.'))
      await completePrivacyRequests(pool, user.id)
        .catch(() => req.log.warn('Conclusao do pedido adiada para as tarefas agendadas.'))
      if (typeof reply.clearCookie === 'function')
        reply.clearCookie(COOKIE, {
          path: '/',
          httpOnly: true,
          sameSite: 'lax',
          secure,
        })
      return { ok: true }
    },
  )
  app.get(
    '/admin/privacy/requests',
    { schema: { tags: ['Administração'] } },
    async (req) => {
      requireUser(req, 'admin')
      return {
        requests: (
          await pool.query(
            `SELECT p.id,p.user_id,p.status,p.requested_at,p.completed_at,
               (SELECT count(*)::int FROM privacy_media_cleanup c WHERE c.request_id=p.id) AS pending_objects,
               (SELECT COALESCE(max(c.attempts),0) FROM privacy_media_cleanup c WHERE c.request_id=p.id) AS cleanup_attempts
             FROM privacy_requests p ORDER BY p.requested_at DESC`,
          )
        ).rows,
      }
    },
  )
}
