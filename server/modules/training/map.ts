import type { FastifyInstance } from 'fastify'
import type { Pool } from 'pg'
import { z } from 'zod'
import { fail } from '../../shared/errors.js'
import { requireUser } from '../../shared/security.js'
import { bodySchema } from '../../shared/validation.js'

const point = z.object({
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
}).strict()
const schema = { tags: ['Mapa'] }
const approximate = (value: number) => Math.round(value * 10) / 10

export async function mapRoutes(app: FastifyInstance, pool: Pool) {
  app.get('/map/location', {
    schema: { ...schema, summary: 'Consultar minha regiao compartilhada' },
  }, async (req) => {
    const user = requireUser(req, 'coach')
    const { rows: [location] } = await pool.query(
      `SELECT map_lat::float8 AS lat,map_lon::float8 AS lon FROM consents
       WHERE user_id=$1 AND purpose='location' AND granted AND map_lat IS NOT NULL`,
      [user.id],
    )
    return { location: location ?? null }
  })

  app.put('/map/location', {
    schema: {
      ...schema,
      summary: 'Salvar regiao aproximada do treinador',
      body: bodySchema(point),
    },
  }, async (req) => {
    const user = requireUser(req, 'coach')
    const { lat, lon } = point.parse(req.body)
    const { rows: [location] } = await pool.query(
      `UPDATE consents c SET map_lat=$2,map_lon=$3,updated_at=now()
       WHERE c.user_id=$1 AND c.purpose='location' AND c.granted
         AND EXISTS (SELECT 1 FROM users u WHERE u.id=c.user_id AND u.role='coach' AND u.disabled_at IS NULL)
       RETURNING map_lat::float8 AS lat,map_lon::float8 AS lon`,
      [user.id, approximate(lat), approximate(lon)],
    )
    if (!location) fail(403, 'CONSENT_REQUIRED', 'Autorize a regiao aproximada antes de compartilhar.')
    return { location }
  })
}
