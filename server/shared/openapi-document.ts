import type { SwaggerTransformObject } from '@fastify/swagger'
import { LEGAL_VERSION } from '../../shared/legal.js'
import { eventSchema } from '../modules/billing/validation.js'
import { z } from 'zod'

type Schema = Record<string, unknown> & {
  required?: string[]
  properties?: Record<string, Schema>
}
type Response = {
  description: string
  content?: Record<string, { schema: Schema }>
  headers?: Record<string, unknown>
}
type Operation = {
  description?: string
  requestBody?: {
    required: boolean
    content: Record<string, { schema: Record<string, unknown> }>
  }
  responses: Record<string, Response>
  parameters?: Array<Record<string, unknown>>
  security?: Array<Record<string, string[]>>
}

const string = { type: 'string' }
const uuid = { ...string, format: 'uuid' }
const binary = { ...string, format: 'binary' }
const object = (properties: Record<string, Schema>) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
})
const json = (description: string, schema: Schema): Response => ({
  description,
  content: { 'application/json': { schema } },
})
const error = (description: string) =>
  json(description, object({ code: string, message: string }))
const query = (name: string, schema: Schema, required = true) => ({
  name,
  in: 'query',
  required,
  schema,
})
const ok = object({ ok: { type: 'boolean', enum: [true] } })

export const describeOpenApi: SwaggerTransformObject = (input) => {
  if ('swaggerObject' in input) return input.swaggerObject
  const document = input.openapiObject
  const paths = document.paths as unknown as Record<
    string,
    Record<string, Operation>
  >
  const auth = '/api/auth'
  const media = '/api/media'

  for (const prefix of [auth, `${auth}/native`]) {
    const register = paths[`${prefix}/register`].post
    const body = register.requestBody!.content['application/json'].schema as Schema
    body.required = [...new Set([...body.required!, 'termsVersion'])]
    Object.assign(body.properties!.termsAccepted, { enum: [true] })
    Object.assign(body.properties!.termsVersion, {
      example: LEGAL_VERSION,
      description: 'Versao exibida no formulario e exigida pela API.',
    })
    register.description =
      'Cadastro de atleta ou treinador. O aceite dos Termos e os consentimentos opcionais sao registrados separadamente.'
  }
  const user = object({
    id: uuid,
    name: string,
    email: { ...string, format: 'email' },
    role: { type: 'string', enum: ['athlete', 'coach', 'admin'] },
  })
  const nativeSession = object({
    user,
    token: { ...string, pattern: '^[a-f0-9]{64}$' },
    expiresAt: { ...string, format: 'date-time' },
  })
  for (const [action, status] of [
    ['register', '201'],
    ['login', '200'],
  ]) {
    const operation = paths[`${auth}/native/${action}`].post
    delete operation.responses['2XX']
    operation.responses[status] = json('Sessao Bearer emitida.', nativeSession)
    const web = paths[`${auth}/${action}`].post
    web.responses[status].headers = {
      'Set-Cookie': {
        description:
          'Cookie de sessao HttpOnly, SameSite=Lax e Secure em HTTPS.',
        schema: string,
      },
    }
  }
  paths[`${auth}/session`].get.security = [
    { cookieAuth: [] },
    { bearerAuth: [] },
    {},
  ]
  paths[`${auth}/session`].get.description =
    'Retorna HTTP 200 com user nulo quando nao ha sessao ativa.'

  const execution = paths['/api/workouts/{id}/execution'].put.requestBody!
    .content['application/json'].schema as Schema
  const metrics = execution.properties!.metrics
  metrics['x-propertyNames'] = metrics.propertyNames
  metrics.description =
    'As chaves do mapa devem ter ate 50 caracteres e existir no catalogo da modalidade.'
  delete metrics.propertyNames
  const createUpload = paths[`${media}/uploads`].post
  const upload = createUpload.requestBody!.content['application/json'].schema as Schema
  const size = upload.properties!.size
  if (typeof size.exclusiveMinimum === 'number') {
    size.minimum = size.exclusiveMinimum
    size.exclusiveMinimum = true
  }
  delete createUpload.responses['2XX']
  createUpload.responses['201'] = json(
    'Sessao de upload criada.',
    object({
      upload: object({
        id: uuid,
        partSize: { type: 'integer' },
        parts: { type: 'integer' },
        expiresAt: { ...string, format: 'date-time' },
      }),
    }),
  )

  const purpose = {
    type: 'string',
    enum: ['verification', 'instruction', 'performance', 'message'],
  }
  const resource = query('resourceId', uuid)
  const mediaResult = object({
    media: { type: 'object', additionalProperties: true },
  })
  const direct = paths[media].post
  direct.parameters = [query('purpose', purpose), resource]
  direct.requestBody = {
    required: true,
    content: { 'multipart/form-data': { schema: object({ file: binary }) } },
  }
  delete direct.responses['2XX']
  direct.responses['201'] = json('Arquivo privado registrado.', mediaResult)
  direct.responses['413'] = error('Arquivo acima do limite.')
  direct.responses['429'] = error('Limite de operacoes de midia.')
  paths[media].get.parameters = [resource]
  paths['/api/reviews'].get.parameters = [query('coachId', uuid, false)]
  paths['/api/billing/plans'].get.parameters = [query('coachId', uuid, false)]
  const messages = paths['/api/contracts/{id}/messages'].get
  messages.parameters = [
    ...(messages.parameters ?? []),
    query('before', uuid, false),
    query(
      'limit',
      { type: 'integer', minimum: 1, maximum: 100, default: 50 },
      false,
    ),
  ]

  const part = paths[`${media}/uploads/{id}/parts/{part}`].put
  part.parameters = [
    { name: 'id', in: 'path', required: true, schema: uuid },
    {
      name: 'part',
      in: 'path',
      required: true,
      schema: { type: 'integer', minimum: 0, maximum: 16 },
    },
  ]
  part.requestBody = {
    required: true,
    content: { 'application/octet-stream': { schema: binary } },
  }
  part.responses = {
    '200': json('Parte registrada.', ok),
    '400': error('Parte ou tamanho invalido.'),
    '401': error('Sessao exigida.'),
    '404': error('Sessao de upload indisponivel.'),
    '409': error('Upload ja concluido.'),
    '413': error('Parte acima de 3 MiB.'),
  }
  const complete = paths[`${media}/uploads/{id}/complete`].post
  delete complete.responses['2XX']
  complete.responses['201'] = json(
    'Midia finalizada ou reapresentada em nova tentativa.',
    mediaResult,
  )

  const download = paths[`${media}/{id}/content`].get
  download.parameters = [
    { name: 'id', in: 'path', required: true, schema: uuid },
    {
      name: 'Range',
      in: 'header',
      required: false,
      schema: string,
      example: 'bytes=0-1023',
    },
  ]
  const content = Object.fromEntries(
    [
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/pdf',
      'video/mp4',
      'video/webm',
    ].map((mime) => [mime, { schema: binary }]),
  )
  const contentRange = { 'Content-Range': { schema: string } }
  download.responses = {
    '200': {
      description: 'Arquivo completo, com o tipo MIME original.',
      headers: { 'Accept-Ranges': { schema: { ...string, enum: ['bytes'] } } },
      content,
    },
    '206': {
      description: 'Faixa solicitada do arquivo.',
      headers: contentRange,
      content,
    },
    '400': error('Identificador invalido.'),
    '401': error('Sessao exigida.'),
    '404': error('Arquivo ausente ou fora do acesso autorizado.'),
    '416': {
      description: 'Faixa invalida, com resposta sem corpo.',
      headers: contentRange,
    },
  }

  const webhook = paths['/api/billing/webhook'].post
  const { $schema: _schema, ...event } = z.toJSONSchema(eventSchema, {
    target: 'openapi-3.0',
    io: 'input',
  })
  webhook.requestBody = {
    required: true,
    content: { 'application/json': { schema: event } },
  }
  webhook.responses = {
    '200': json(
      'Evento aceito para processamento.',
      object({ received: { type: 'boolean', enum: [true] } }),
    ),
    '400': error('Evento invalido.'),
    '401': error('Notificacao nao autenticada.'),
    '429': error('Limite de requisicoes.'),
    '503': error('Modo academico sem processamento externo.'),
  }
  paths['/api/billing/checkout'].post.responses['503'] = error(
    'Checkout externo indisponivel no modo academico.',
  )
  return document
}
