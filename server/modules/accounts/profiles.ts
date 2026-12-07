import type { FastifyInstance } from 'fastify'
import type { Pool, PoolClient } from 'pg'
import type { Profile } from '../../../shared/contracts.js'
import { transaction } from '../../db/pool.js'
import { fail } from '../../shared/errors.js'
import { requireUser } from '../../shared/security.js'
import { bodySchema, profileSchema } from '../../shared/validation.js'
import { normalizeRegistryName } from '../../services/cref-lookup.js'

export const profileColumns = `u.id AS "userId",u.role,u.name,u.email,p.city,p.bio,p.sports,p.goals,p.levels,
 p.availability,p.mode,p.budget::float8,p.price::float8,p.cref,p.qualification,p.verification_status AS "verificationStatus",
 p.verification_reason AS "verificationReason",p.verification_expires_at AS "verificationExpiresAt"`
export const profileFrom = 'FROM users u JOIN profiles p ON p.user_id=u.id'
export const profileSelect = `SELECT ${profileColumns} ${profileFrom}`
export async function profileFor(
  pool: Pool | PoolClient,
  id: string,
): Promise<Profile> {
  const { rows } = await pool.query<Profile>(`${profileSelect} WHERE u.id=$1`, [
    id,
  ])
  if (!rows[0]) fail(404, 'NOT_FOUND', 'Perfil não encontrado.')
  return rows[0]
}
export async function profilesRoutes(app: FastifyInstance, pool: Pool, automaticCref = false) {
  app.get('/profiles/me/preview', {
    schema: { tags: ['Perfis'], summary: 'Consultar resumo do proprio perfil' },
  }, async (req) => {
    const user = requireUser(req)
    if (user.role === 'admin') fail(403, 'FORBIDDEN', 'Resumo disponivel para atletas e treinadores.')
    const { rows: [preview] } = await pool.query(
      `SELECT u.name,COALESCE(p.bio,'') AS bio,
         CASE WHEN u.role='athlete' THEN (
           SELECT COUNT(DISTINCT c.coach_id)::int FROM consultations x
           JOIN contracts c ON c.id=x.contract_id
           WHERE c.athlete_id=u.id AND x.status='completed'
         ) END AS "consultedCoaches"
       FROM users u LEFT JOIN profiles p ON p.user_id=u.id
       WHERE u.id=$1 AND u.disabled_at IS NULL`,
      [user.id],
    )
    if (!preview) fail(404, 'NOT_FOUND', 'Perfil indisponivel.')
    return { preview }
  })
  app.get(
    '/profiles/me',
    { schema: { tags: ['Perfis'], summary: 'Consultar meu perfil' } },
    async (req) => ({ profile: await profileFor(pool, requireUser(req).id) }),
  )
  app.put(
    '/profiles/me',
    {
      schema: {
        tags: ['Perfis'],
        summary: 'Atualizar preferências e dados de perfil',
        body: bodySchema(profileSchema),
      },
    },
    async (req) => {
      const user = requireUser(req)
      if (user.role === 'admin')
        fail(403, 'FORBIDDEN', 'Administrador não possui perfil esportivo.')
      const p = profileSchema.parse(req.body)
      for (const values of [p.sports, p.goals, p.levels, p.availability]) {
        if (new Set(values).size !== values.length)
          fail(
            400,
            'VALIDATION',
            'As opções do perfil não podem estar repetidas.',
          )
      }
      await transaction(pool, async (client) => {
        if (automaticCref && user.role === 'coach') {
          const current = (await client.query<{ name: string }>(
            'SELECT name FROM users WHERE id=$1 AND disabled_at IS NULL FOR UPDATE',
            [user.id],
          )).rows[0]
          if (!current) fail(401, 'UNAUTHENTICATED', 'Esta conta foi encerrada.')
          if (normalizeRegistryName(current.name) !== normalizeRegistryName(p.name)) {
            await client.query(
              `UPDATE profiles SET verification_status='unsubmitted',
                verification_reason='Consulte o CREF novamente para confirmar o novo nome.',
                verification_expires_at=NULL
                WHERE user_id=$1 AND verification_status='approved'`,
              [user.id],
            )
          }
        }
        const account = await client.query(
          'UPDATE users SET name=$1 WHERE id=$2 AND disabled_at IS NULL RETURNING id',
          [p.name, user.id],
        )
        if (!account.rowCount)
          fail(401, 'UNAUTHENTICATED', 'Esta conta foi encerrada.')
        await client.query(
          `UPDATE profiles SET city=$1,bio=$2,sports=$3,goals=$4,levels=$5,availability=$6,
        mode=$7,budget=$8,price=$9 WHERE user_id=$10`,
          [
            p.city,
            p.bio,
            p.sports,
            p.goals,
            p.levels,
            p.availability,
            p.mode,
            p.budget,
            p.price,
            user.id,
          ],
        )
      })
      return { profile: await profileFor(pool, user.id) }
    },
  )
}
