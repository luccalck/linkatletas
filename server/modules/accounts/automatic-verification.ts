import type { PoolClient } from 'pg'
import { fail } from '../../shared/errors.js'

export async function recordAutomaticVerification(client: PoolClient, userId: string, cref: string) {
  await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', ['cref:' + cref])
  const currentOwner = await client.query(
    `SELECT 1 FROM profiles p JOIN users u ON u.id=p.user_id
     WHERE p.cref=$1 AND p.user_id<>$2 AND u.disabled_at IS NULL
       AND (p.verification_status='approved' OR EXISTS (
         SELECT 1 FROM verifications v WHERE v.coach_id=p.user_id
           AND v.cref=p.cref AND v.source='confef' AND v.status='approved'
       ))`,
    [cref, userId],
  )
  if (currentOwner.rowCount)
    fail(409, 'CREF_ALREADY_LINKED', 'Este CREF ja esta vinculado a outra conta.')

  const reason = 'Nome e numero correspondem a listagem publica do CONFEF.'
  await client.query(
    `UPDATE verifications SET status='rejected',reviewed_at=now(),reason='Substituida pela consulta automatica.'
     WHERE coach_id=$1 AND status='pending'`,
    [userId],
  )
  const { rows } = await client.query<{ id: string }>(
    `INSERT INTO verifications(coach_id,cref,evidence,qualification,status,reason,reviewed_at,expires_at,source)
     SELECT user_id,$2,'Consulta publica do CONFEF',qualification,'approved',$3,now(),now()+interval '365 days','confef'
     FROM profiles WHERE user_id=$1 RETURNING id`,
    [userId, cref, reason],
  )
  await client.query(
    `UPDATE profiles SET cref=$2,verification_status='approved',verification_reason=$3,
       verification_expires_at=now()+interval '365 days' WHERE user_id=$1`,
    [userId, cref, reason],
  )
  await client.query(
    "INSERT INTO administrative_audit(subject_id,action,reason) VALUES($1,'verification:confef_confirmed',$2)",
    [userId, reason],
  )
  return rows[0].id
}
