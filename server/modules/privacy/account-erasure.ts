import type { PoolClient } from 'pg'
import { encryptPrivate } from '../../shared/crypto.js'
import { queuePrivacyMediaCleanup } from './media-cleanup.js'

export async function eraseAccount(
  client: PoolClient,
  userId: string,
  requestId: string,
) {
  await queuePrivacyMediaCleanup(client, userId, { requestId })
  await client.query('DELETE FROM sessions WHERE user_id=$1', [userId])
  await client.query('DELETE FROM password_resets WHERE user_id=$1', [
    userId,
  ])
  await client.query('DELETE FROM mail_outbox WHERE user_id=$1', [
    userId,
  ])
  await client.query('DELETE FROM private_health WHERE user_id=$1', [
    userId,
  ])
  await client.query('DELETE FROM consents WHERE user_id=$1', [userId])
  await client.query(
    "UPDATE users SET name='Conta encerrada',email=$1,password_hash='',disabled_at=now() WHERE id=$2",
    [`closed-${userId}@deleted.local`, userId],
  )
  await client.query(
    "UPDATE profiles SET city='',bio='',sports='{}',goals='{}',levels='{}',availability='{}',budget=0,price=0,cref='',qualification='',verification_status='unsubmitted',verification_reason='',verification_expires_at=NULL WHERE user_id=$1",
    [userId],
  )
  await client.query(
    "UPDATE contracts SET status='cancelled' WHERE (athlete_id=$1 OR coach_id=$1) AND status IN ('pending','active','suspended')",
    [userId],
  )
  await client.query(
    'UPDATE messages SET body_ciphertext=$1 WHERE sender_id=$2',
    [encryptPrivate('Conteúdo eliminado pelo titular.'), userId],
  )
  await client.query(
    'UPDATE media_feedback SET encrypted_text=$1 WHERE author_id=$2',
    [encryptPrivate('Conteúdo eliminado pelo titular.'), userId],
  )
  await client.query(
    "UPDATE executions SET notes='',metrics='{}',private_payload=NULL WHERE workout_id IN (SELECT w.id FROM workouts w JOIN contracts c ON c.id=w.contract_id WHERE c.athlete_id=$1)",
    [userId],
  )
  await client.query(
    "UPDATE verifications SET evidence='Eliminado pelo titular',cref='',qualification='',reason='' WHERE coach_id=$1",
    [userId],
  )
  await client.query('DELETE FROM notifications WHERE user_id=$1', [
    userId,
  ])
  await client.query(
    "UPDATE reviews SET body='Conteúdo eliminado pelo titular.',reply=NULL,hidden=true WHERE athlete_id=$1",
    [userId],
  )
  await client.query('UPDATE reviews SET reply=NULL WHERE coach_id=$1', [
    userId,
  ])
  await client.query(
    "UPDATE consultations SET description_ciphertext=$1,title='Consultoria encerrada',meeting_url=NULL,external_event_id=NULL,status='cancelled' WHERE contract_id IN (SELECT id FROM contracts WHERE athlete_id=$2 OR coach_id=$2)",
    [encryptPrivate('Conteúdo eliminado pelo titular.'), userId],
  )
}
