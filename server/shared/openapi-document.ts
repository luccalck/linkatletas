import type { SwaggerTransformObject } from '@fastify/swagger'
import { LEGAL_VERSION } from '../../shared/legal.js'
import { eventSchema } from '../modules/billing/validation.js'
import { z } from 'zod'

type Schema = Record<string, unknown> & {
  required?: string[]
  properties?: Record<string, Schema>
}
type Parameter = {
  name: string
  in: 'path' | 'query' | 'header' | 'cookie'
  required: boolean
  schema: Schema
  description?: string
  example?: unknown
}
type Response = {
  description: string
  content?: Record<string, { schema: Schema }>
  headers?: Record<string, unknown>
}
type Operation = {
  summary?: string
  description?: string
  tags?: string[]
  requestBody?: {
    required: boolean
    content: Record<string, { schema: Record<string, unknown> }>
  }
  responses: Record<string, Response>
  parameters?: Parameter[]
  security?: Array<Record<string, string[]>>
}

const string: Schema = { type: 'string' }
const boolean: Schema = { type: 'boolean' }
const number: Schema = { type: 'number' }
const integer: Schema = { type: 'integer' }
const uuid: Schema = { type: 'string', format: 'uuid' }
const email: Schema = { type: 'string', format: 'email' }
const dateTime: Schema = { type: 'string', format: 'date-time' }
const binary: Schema = { type: 'string', format: 'binary' }
const mapPoint: Schema = {
  type: 'object',
  required: ['lat', 'lon'],
  properties: {
    lat: { type: 'number', minimum: -90, maximum: 90 },
    lon: { type: 'number', minimum: -180, maximum: 180 },
  },
}
const stringArray: Schema = { type: 'array', items: string }
const array = (items: Schema): Schema => ({ type: 'array', items })
const nullable = (schema: Schema): Schema => ({ ...schema, nullable: true })
const object = (
  properties: Record<string, Schema>,
  required = Object.keys(properties),
): Schema => ({
  type: 'object',
  properties,
  required,
})
const ref = (name: string): Schema => ({ $ref: `#/components/schemas/${name}` })
const nullableRef = (name: string): Schema => ({
  allOf: [ref(name)],
  nullable: true,
})
const json = (
  description: string,
  schema: Schema,
  headers?: Record<string, unknown>,
): Response => ({
  description,
  ...(headers ? { headers } : {}),
  content: { 'application/json': { schema } },
})
const error = (description: string): Response =>
  json(description, ref('ApiError'))
const query = (name: string, schema: Schema, required = true): Parameter => ({
  name,
  in: 'query',
  required,
  schema,
})
const ok = object({ ok: { type: 'boolean', enum: [true] } })
const clearCookieHeader = {
  'Set-Cookie': {
    description: 'Remove o cookie HttpOnly la_session quando presente.',
    schema: string,
  },
}
const sessionCookieHeader = {
  'Set-Cookie': {
    description: 'Cookie de sessao HttpOnly, SameSite=Lax e Secure em HTTPS.',
    schema: string,
  },
}

const errorDescriptions: Record<string, string> = {
  '400': 'Dados de entrada invalidos.',
  '401': 'Sessao ou credencial ausente ou invalida.',
  '403': 'Operacao nao permitida para o papel, origem ou consentimento.',
  '404': 'Recurso inexistente ou fora do escopo autorizado.',
  '409': 'Conflito de estado ou unicidade.',
  '413': 'Conteudo acima do limite permitido.',
  '429': 'Limite de requisicoes atingido.',
  '500': 'Falha interna ao processar a requisicao.',
  '502': 'Falha ou recusa na comunicacao com o provedor externo.',
  '503': 'Integracao externa desabilitada ou indisponivel.',
}

const errors = (...codes: string[]): Record<string, Response> =>
  Object.fromEntries(
    codes.map((code) => [
      code,
      error(errorDescriptions[code] ?? 'Erro na requisicao.'),
    ]),
  )

const setParameters = (operation: Operation, additions: Parameter[]) => {
  const merged = new Map<string, Parameter>()
  for (const raw of operation.parameters ?? []) {
    const item = raw as Parameter
    merged.set(`${item.in}:${item.name}`, item)
  }
  for (const item of additions) {
    merged.set(`${item.in}:${item.name}`, item)
  }
  operation.parameters = [...merged.values()]
}

const setResponses = (
  operation: Operation,
  status: string,
  success: Response,
  errorCodes: string[],
) => {
  operation.responses = {
    [status]: success,
    ...errors(...errorCodes),
  }
}

const purposeEnum: Schema = {
  type: 'string',
  enum: ['verification', 'instruction', 'performance', 'message'],
}
const mimeEnum: Schema = {
  type: 'string',
  enum: [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
    'video/mp4',
    'video/webm',
  ],
}
const verificationStatusEnum: Schema = {
  type: 'string',
  enum: [
    'unsubmitted',
    'pending',
    'approved',
    'rejected',
    'suspended',
    'expired',
  ],
}

const summaries: Record<string, Record<string, string>> = {
  '/api/admin/coaches/{id}/verification': {
    patch: 'Suspender ou reprovar registro profissional com auditoria',
  },
  '/api/auth/forgot-password': {
    post: 'Solicitar recuperacao de senha na Web',
  },
  '/api/auth/reset-password': {
    post: 'Redefinir senha com token unico e limpar cookie',
  },
  '/api/auth/native/forgot-password': {
    post: 'Solicitar recuperacao de senha no aplicativo',
  },
  '/api/auth/native/reset-password': {
    post: 'Redefinir senha no aplicativo sem iniciar sessao',
  },
  '/api/privacy/policy': {
    get: 'Consultar Politica de Privacidade e Termos vigentes',
  },
  '/api/privacy/terms': {
    get: 'Consultar Termos de Servico vigentes',
  },
  '/api/privacy/consents': {
    get: 'Consultar consentimentos opcionais do titular',
    put: 'Registrar ou revogar consentimento opcional',
  },
  '/api/privacy/health': {
    get: 'Consultar dados privados de saude do titular',
    put: 'Registrar dados cifrados de saude mediante consentimento',
  },
  '/api/privacy/export': {
    get: 'Exportar dados pessoais e registros do titular',
  },
  '/api/privacy/delete': {
    post: 'Solicitar encerramento e anonimizacao da conta',
  },
  '/api/admin/privacy/requests': {
    get: 'Listar pedidos de encerramento e limpeza pendente',
  },
  '/api/media/uploads': {
    post: 'Iniciar sessao de upload privado em partes',
  },
  '/api/media/uploads/{id}/parts/{part}': {
    put: 'Enviar parte binaria cifrada do upload',
  },
  '/api/media/uploads/{id}': {
    delete: 'Cancelar sessao de upload e remover partes',
  },
  '/api/media/uploads/{id}/complete': {
    post: 'Concluir upload em partes e validar arquivo',
  },
  '/api/media': {
    post: 'Enviar arquivo privado direto via multipart',
    get: 'Listar arquivos privados autorizados do recurso',
  },
  '/api/media/{id}/accessibility': {
    put: 'Registrar texto alternativo e legendas WebVTT',
  },
  '/api/media/{id}/captions': {
    get: 'Baixar legendas WebVTT autorizadas do video',
  },
  '/api/media/{id}/content': {
    get: 'Baixar conteudo original ou faixa parcial do arquivo',
  },
  '/api/media/{id}': {
    delete: 'Excluir arquivo privado pelo titular',
  },
  '/api/media/{id}/feedback': {
    post: 'Registrar correcao tecnica em midia de performance',
  },
}

const buildComponentSchemas = (): Record<string, Schema> => ({
  ApiError: object(
    {
      code: string,
      message: string,
      fields: { type: 'object', additionalProperties: stringArray },
    },
    ['code', 'message'],
  ),
  AppUser: object({
    id: uuid,
    name: string,
    email,
    role: { type: 'string', enum: ['athlete', 'coach', 'admin'] },
  }),
  Profile: object(
    {
      userId: uuid,
      role: { type: 'string', enum: ['athlete', 'coach', 'admin'] },
      name: string,
      email,
      city: string,
      bio: string,
      sports: stringArray,
      goals: stringArray,
      levels: stringArray,
      availability: stringArray,
      mode: { type: 'string', enum: ['online', 'presencial', 'hibrido'] },
      budget: number,
      price: number,
      cref: string,
      qualification: string,
      verificationStatus: verificationStatusEnum,
      verificationReason: string,
      verificationExpiresAt: nullable(dateTime),
    },
    [
      'userId',
      'role',
      'name',
      'email',
      'city',
      'bio',
      'sports',
      'goals',
      'levels',
      'availability',
      'mode',
      'budget',
      'price',
      'cref',
      'verificationStatus',
      'verificationReason',
    ],
  ),
  CoachCard: object(
    {
      userId: uuid,
      name: string,
      city: string,
      bio: string,
      sports: stringArray,
      goals: stringArray,
      levels: stringArray,
      availability: stringArray,
      mode: { type: 'string', enum: ['online', 'presencial', 'hibrido'] },
      price: number,
      cref: string,
      qualification: string,
      verificationStatus: verificationStatusEnum,
      verificationReason: string,
      verificationExpiresAt: nullable(dateTime),
      score: number,
      reasons: stringArray,
      mapLocation: mapPoint,
    },
    ['userId', 'name', 'sports', 'score', 'reasons'],
  ),
  Verification: object(
    {
      id: uuid,
      coachId: uuid,
      coachName: string,
      cref: string,
      qualification: string,
      evidence: string,
      status: { type: 'string', enum: ['pending', 'approved', 'rejected'] },
      reason: string,
      submittedAt: dateTime,
      reviewedAt: nullable(dateTime),
      reviewerId: nullable(uuid),
      documentId: nullable(uuid),
      expiresAt: nullable(dateTime),
      source: string,
      currentStatus: verificationStatusEnum,
      currentReason: string,
    },
    [
      'id',
      'coachId',
      'coachName',
      'cref',
      'evidence',
      'status',
      'reason',
      'submittedAt',
      'reviewedAt',
      'reviewerId',
    ],
  ),
  Contract: object({
    id: uuid,
    athleteId: uuid,
    coachId: uuid,
    athleteName: string,
    coachName: string,
    status: {
      type: 'string',
      enum: ['pending', 'active', 'rejected', 'cancelled', 'suspended'],
    },
    createdAt: dateTime,
    decidedAt: nullable(dateTime),
  }),
  MediaFeedback: object({
    id: uuid,
    authorId: uuid,
    authorName: string,
    text: string,
    createdAt: dateTime,
  }),
  MediaAsset: object(
    {
      id: uuid,
      ownerId: uuid,
      purpose: purposeEnum,
      resourceId: uuid,
      name: string,
      mimeType: mimeEnum,
      size: integer,
      createdAt: dateTime,
      alternativeText: string,
      hasCaptions: boolean,
      feedback: array(ref('MediaFeedback')),
    },
    [
      'id',
      'ownerId',
      'purpose',
      'resourceId',
      'name',
      'mimeType',
      'size',
      'createdAt',
    ],
  ),
  Message: object({
    id: uuid,
    contractId: uuid,
    senderId: uuid,
    senderName: string,
    text: string,
    mediaId: nullable(uuid),
    createdAt: dateTime,
    readAt: nullable(dateTime),
  }),
  Notification: object({
    id: uuid,
    kind: string,
    title: string,
    resourceId: nullable(uuid),
    createdAt: dateTime,
    readAt: nullable(dateTime),
  }),
  Review: object({
    id: uuid,
    contractId: uuid,
    athleteId: uuid,
    athleteName: string,
    coachId: uuid,
    coachName: string,
    rating: { type: 'integer', minimum: 1, maximum: 5 },
    text: string,
    reply: nullable(string),
    repliedAt: nullable(dateTime),
    hidden: boolean,
    createdAt: dateTime,
    updatedAt: dateTime,
  }),
  ReviewReport: object({
    id: uuid,
    reviewId: uuid,
    reporterId: uuid,
    reason: string,
    createdAt: dateTime,
  }),
  Consultation: object({
    id: uuid,
    contractId: uuid,
    athleteId: uuid,
    athleteName: string,
    coachId: uuid,
    coachName: string,
    title: string,
    description: string,
    startsAt: dateTime,
    durationMinutes: integer,
    status: { type: 'string', enum: ['scheduled', 'cancelled', 'completed'] },
    meetingUrl: nullable(string),
    externalEventId: nullable(string),
    createdAt: dateTime,
    updatedAt: dateTime,
  }),
  ConsultationHistory: object({
    id: uuid,
    actorId: nullable(uuid),
    action: string,
    previousStartsAt: nullable(dateTime),
    newStartsAt: nullable(dateTime),
    reason: string,
    createdAt: dateTime,
  }),
  BillingConfig: object({
    mode: { type: 'string', enum: ['academic', 'asaas'] },
    environment: {
      type: 'string',
      enum: ['disabled', 'sandbox', 'production'],
    },
    available: boolean,
    commissionBps: integer,
    graceDays: integer,
  }),
  BillingWallet: object({
    walletId: uuid,
    updatedAt: dateTime,
  }),
  BillingPlan: object({
    coachId: uuid,
    name: string,
    amountCents: integer,
    active: boolean,
  }),
  BillingSubscription: object({
    id: uuid,
    contractId: uuid,
    athleteId: uuid,
    coachId: uuid,
    athleteName: string,
    coachName: string,
    planName: string,
    amountCents: integer,
    commissionBps: integer,
    environment: { type: 'string', enum: ['sandbox', 'production'] },
    state: {
      type: 'string',
      enum: [
        'awaiting_payment',
        'regular',
        'grace',
        'suspended',
        'cancellation_requested',
        'ended',
        'uncertain',
      ],
    },
    checkoutUrl: nullable(string),
    paidUntil: nullable(string),
    graceUntil: nullable(string),
    cancellationConfirmed: boolean,
    cancellationReason: string,
    createdAt: dateTime,
  }),
  BillingPayment: object({
    id: uuid,
    subscriptionId: uuid,
    providerPaymentId: string,
    amountCents: integer,
    netCents: integer,
    status: string,
    paidAt: nullable(string),
    dueDate: nullable(string),
    environment: { type: 'string', enum: ['sandbox', 'production'] },
    coachShareCents: integer,
    platformShareCents: integer,
  }),
  BillingSummary: object({
    subscriptions: array(ref('BillingSubscription')),
    payments: array(ref('BillingPayment')),
    totals: object({
      receivedCents: integer,
      coachShareCents: integer,
      platformShareCents: integer,
    }),
  }),
  ConsentRecord: object({
    purpose: {
      type: 'string',
      enum: ['performance', 'health', 'communications', 'location'],
    },
    granted: boolean,
    version: string,
    updatedAt: dateTime,
  }),
  PrivateHealth: object(
    {
      notes: string,
      heightCm: number,
      weightKg: number,
    },
    ['notes'],
  ),
  LegalDocument: object({
    version: string,
    updatedAt: string,
    title: string,
    summary: string,
    sections: array(
      object(
        {
          id: string,
          title: string,
          paragraphs: stringArray,
          items: stringArray,
        },
        ['id', 'title', 'paragraphs'],
      ),
    ),
  }),
})

export const describeOpenApi: SwaggerTransformObject = (input) => {
  if ('swaggerObject' in input) return input.swaggerObject
  const document = input.openapiObject
  const components = (document.components ??= {})
  components.schemas = {
    ...(components.schemas ?? {}),
    ...buildComponentSchemas(),
  } as typeof components.schemas
  const paths = document.paths as unknown as Record<
    string,
    Record<string, Operation>
  >
  const auth = '/api/auth'
  const media = '/api/media'

  for (const [route, methods] of Object.entries(paths)) {
    for (const [method, operation] of Object.entries(methods)) {
      const configuredSummary = summaries[route]?.[method]
      if (configuredSummary && !operation.summary) {
        operation.summary = configuredSummary
      }
      if (route.includes('{id}')) {
        setParameters(operation, [
          { name: 'id', in: 'path', required: true, schema: uuid },
        ])
      }
    }
  }

  for (const prefix of [auth, `${auth}/native`]) {
    const register = paths[`${prefix}/register`].post
    const body = register.requestBody!.content['application/json'].schema as Schema
    body.required = [...new Set([...body.required!, 'termsVersion'])]
    Object.assign(body.properties!.termsAccepted, { enum: [true] })
    Object.assign(body.properties!.termsVersion, {
      example: LEGAL_VERSION,
      description: 'Versao exibida no formulario e exigida pela API.',
    })
    Object.assign(body.properties!.cref, {
      example: '123456-G/SP',
      description: 'Obrigatorio para treinador quando auth/session informar crefLookupRequired.',
    })
    Object.assign(register.responses, errors('409', '422', '503'))
    register.description =
      'Cadastro de atleta ou treinador. Com a consulta ativa, a correspondencia na listagem do CONFEF libera o registro do treinador. Os Termos e os consentimentos opcionais sao registrados separadamente.'
  }

  const nativeSession = object({
    user: ref('AppUser'),
    token: { ...string, pattern: '^[a-f0-9]{64}$' },
    expiresAt: dateTime,
  })
  for (const [action, status] of [
    ['register', '201'],
    ['login', '200'],
  ]) {
    const operation = paths[`${auth}/native/${action}`].post
    delete operation.responses['2XX']
    operation.responses[status] = json('Sessao Bearer emitida.', nativeSession)
    const web = paths[`${auth}/${action}`].post
    web.responses[status].headers = sessionCookieHeader
  }

  paths[`${auth}/session`].get.security = [
    { cookieAuth: [] },
    { bearerAuth: [] },
    {},
  ]
  paths[`${auth}/session`].get.description =
    'Retorna HTTP 200 com user nulo quando nao ha sessao ativa. crefLookupRequired informa se o cadastro de treinador exige a consulta profissional.'

  const forgotResponse = json(
    'Instrucoes enfileiradas se a conta existir.',
    object({ ok: { type: 'boolean', enum: [true] }, message: string }),
  )
  setResponses(paths[`${auth}/forgot-password`].post, '200', forgotResponse, [
    '400',
    '403',
    '429',
    '500',
  ])
  setResponses(
    paths[`${auth}/native/forgot-password`].post,
    '200',
    forgotResponse,
    ['400', '429', '500'],
  )
  setResponses(
    paths[`${auth}/reset-password`].post,
    '200',
    json('Senha redefinida e sessoes anteriores encerradas.', ok, clearCookieHeader),
    ['400', '403', '429', '500'],
  )
  setResponses(
    paths[`${auth}/native/reset-password`].post,
    '200',
    json('Senha redefinida e sessoes anteriores encerradas.', ok),
    ['400', '429', '500'],
  )

  paths['/api/profiles/me'].get.responses['200'] = json(
    'Perfil esportivo do titular.',
    object({ profile: ref('Profile') }),
  )
  paths['/api/profiles/me'].put.responses['200'] = json(
    'Perfil esportivo atualizado.',
    object({ profile: ref('Profile') }),
  )
  setResponses(
    paths['/api/profiles/me/preview'].get,
    '200',
    json('Resumo do perfil autenticado.', object({
      preview: object({ name: string, bio: string, consultedCoaches: nullable(integer) }),
    })),
    ['401', '403', '404', '429', '500'],
  )
  setResponses(
    paths['/api/map/location'].get,
    '200',
    json('Regiao aproximada do proprio treinador.', object({ location: nullable(mapPoint) })),
    ['401', '403', '429', '500'],
  )
  setResponses(
    paths['/api/map/location'].put,
    '200',
    json('Regiao aproximada salva com consentimento.', object({ location: mapPoint })),
    ['400', '401', '403', '429', '500'],
  )
  paths['/api/coaches'].get.responses['200'] = json(
    'Treinadores aprovados compativeis com o atleta.',
    object({ coaches: array(ref('CoachCard')) }),
  )
  paths['/api/verifications'].get.responses['200'] = json(
    'Historico de verificacoes do treinador.',
    object({ verifications: array(ref('Verification')), automatic: { type: 'boolean' } }, ['verifications']),
  )
  paths['/api/verifications'].post.responses['201'] = json(
    'Verificacao profissional registrada. A consulta ativa confirma o registro automaticamente.',
    object({ verification: ref('Verification') }),
  )
  Object.assign(paths['/api/verifications'].post.responses, errors('409', '422', '503'))
  paths['/api/admin/verifications'].get.responses['200'] = json(
    'Historico profissional para acompanhamento da administracao.',
    object({ verifications: array(ref('Verification')), automatic: { type: 'boolean' } }, ['verifications']),
  )
  paths['/api/admin/verifications/{id}'].patch.responses['200'] = json(
    'Decisao administrativa registrada com auditoria.',
    object({ verification: ref('Verification') }),
  )
  setResponses(
    paths['/api/admin/coaches/{id}/verification'].patch,
    '200',
    json('Estado profissional do treinador atualizado.', ok),
    ['400', '401', '403', '404', '429', '500'],
  )
  setResponses(
    paths['/api/contracts/{id}/cancel'].post,
    '200',
    json('Vinculo encerrado ou solicitacao cancelada.', object({ contract: ref('Contract') })),
    ['400', '401', '403', '404', '409', '429', '500'],
  )

  const execution = paths['/api/workouts/{id}/execution'].put.requestBody!
    .content['application/json'].schema as Schema
  const metrics = execution.properties!.metrics
  if ('propertyNames' in metrics) {
    metrics['x-propertyNames'] = metrics.propertyNames
    delete metrics.propertyNames
  }
  metrics.description =
    'As chaves do mapa devem ter ate 50 caracteres e existir no catalogo da modalidade.'

  setResponses(
    paths['/api/privacy/policy'].get,
    '200',
    json(
      'Politica de Privacidade resumida, documento integral e Termos vigentes.',
      object({
        policy: object({ version: string, text: string, retention: string }),
        document: ref('LegalDocument'),
        terms: ref('LegalDocument'),
      }),
    ),
    ['429', '500'],
  )
  setResponses(
    paths['/api/privacy/terms'].get,
    '200',
    json('Termos de Servico vigentes.', object({ terms: ref('LegalDocument') })),
    ['429', '500'],
  )
  setResponses(
    paths['/api/privacy/consents'].get,
    '200',
    json(
      'Consentimentos opcionais registrados para o titular.',
      object({ consents: array(ref('ConsentRecord')) }),
    ),
    ['401', '429', '500'],
  )
  setResponses(
    paths['/api/privacy/consents'].put,
    '200',
    json(
      'Consentimento atualizado e historico auditado.',
      object({ consents: array(ref('ConsentRecord')) }),
    ),
    ['400', '401', '403', '429', '500'],
  )
  setResponses(
    paths['/api/privacy/health'].get,
    '200',
    json(
      'Dados privados de saude do titular ou nulo.',
      object({ health: nullableRef('PrivateHealth') }),
    ),
    ['401', '429', '500'],
  )
  setResponses(
    paths['/api/privacy/health'].put,
    '200',
    json(
      'Dados de saude cifrados e armazenados sob consentimento.',
      object({ health: ref('PrivateHealth') }),
    ),
    ['400', '401', '403', '429', '500'],
  )
  const genericRecord: Schema = { type: 'object', additionalProperties: true }
  setResponses(
    paths['/api/privacy/export'].get,
    '200',
    json(
      'Exportacao estruturada dos dados pessoais do titular.',
      object({
        exportedAt: dateTime,
        user: ref('AppUser'),
        profile: genericRecord,
        verifications: array(genericRecord),
        contracts: array(genericRecord),
        workouts: array(genericRecord),
        executions: array(genericRecord),
        health: nullableRef('PrivateHealth'),
        consents: array(genericRecord),
        consentHistory: array(genericRecord),
        media: array(genericRecord),
        mediaFeedback: array(genericRecord),
        messages: array(genericRecord),
        reviews: array(genericRecord),
        reviewReplies: array(genericRecord),
        reviewReports: array(genericRecord),
        consultations: array(genericRecord),
        notifications: array(genericRecord),
        financial: object({
          subscriptions: array(genericRecord),
          payments: array(genericRecord),
          wallet: nullable(genericRecord),
          plan: nullable(genericRecord),
        }),
      }),
    ),
    ['401', '429', '500'],
  )
  setResponses(
    paths['/api/privacy/delete'].post,
    '200',
    json('Conta encerrada, anonimizada e sessao limpa.', ok, clearCookieHeader),
    ['400', '401', '403', '409', '429', '500'],
  )
  setResponses(
    paths['/api/admin/privacy/requests'].get,
    '200',
    json(
      'Solicitacoes de encerramento e estado da limpeza de objetos.',
      object({
        requests: array(
          object({
            id: uuid,
            user_id: nullable(uuid),
            status: string,
            requested_at: dateTime,
            completed_at: nullable(dateTime),
            pending_objects: integer,
            cleanup_attempts: integer,
          }),
        ),
      }),
    ),
    ['401', '403', '429', '500'],
  )

  const createUpload = paths[`${media}/uploads`].post
  const upload = createUpload.requestBody!.content['application/json'].schema as Schema
  const size = upload.properties!.size
  if (typeof size.exclusiveMinimum === 'number') {
    size.minimum = size.exclusiveMinimum
    size.exclusiveMinimum = true
  }
  setResponses(
    createUpload,
    '201',
    json(
      'Sessao de upload criada.',
      object({
        upload: object({
          id: uuid,
          partSize: integer,
          parts: integer,
          expiresAt: dateTime,
        }),
      }),
    ),
    ['400', '401', '403', '404', '429', '500'],
  )

  const resource = query('resourceId', uuid)
  const mediaResult = object({ media: ref('MediaAsset') })
  const direct = paths[media].post
  setParameters(direct, [query('purpose', purposeEnum), resource])
  direct.requestBody = {
    required: true,
    content: { 'multipart/form-data': { schema: object({ file: binary }) } },
  }
  setResponses(
    direct,
    '201',
    json('Arquivo privado registrado.', mediaResult),
    ['400', '401', '403', '404', '413', '429', '500'],
  )

  setParameters(paths[media].get, [resource])
  setResponses(
    paths[media].get,
    '200',
    json('Lista de arquivos privados autorizados.', object({ media: array(ref('MediaAsset')) })),
    ['400', '401', '404', '500'],
  )
  setParameters(paths['/api/reviews'].get, [query('coachId', uuid, false)])
  setParameters(paths['/api/billing/plans'].get, [query('coachId', uuid, false)])
  setParameters(paths['/api/contracts/{id}/messages'].get, [
    query('before', uuid, false),
    query(
      'limit',
      { type: 'integer', minimum: 1, maximum: 100, default: 50 },
      false,
    ),
  ])

  const part = paths[`${media}/uploads/{id}/parts/{part}`].put
  setParameters(part, [
    { name: 'id', in: 'path', required: true, schema: uuid },
    {
      name: 'part',
      in: 'path',
      required: true,
      schema: { type: 'integer', minimum: 0, maximum: 16 },
    },
  ])
  part.requestBody = {
    required: true,
    content: { 'application/octet-stream': { schema: binary } },
  }
  setResponses(part, '200', json('Parte registrada.', ok), [
    '400',
    '401',
    '403',
    '404',
    '409',
    '413',
    '500',
  ])

  setResponses(
    paths[`${media}/uploads/{id}`].delete,
    '200',
    json('Sessao de upload cancelada.', ok),
    ['400', '401', '403', '404', '500'],
  )
  setResponses(
    paths[`${media}/uploads/{id}/complete`].post,
    '201',
    json('Midia finalizada ou reapresentada em nova tentativa.', mediaResult),
    ['400', '401', '403', '404', '409', '413', '429', '500'],
  )
  setResponses(
    paths[`${media}/{id}/accessibility`].put,
    '200',
    json('Texto alternativo e legendas atualizados.', ok),
    ['400', '401', '403', '404', '500'],
  )
  paths[`${media}/{id}/captions`].get.responses = {
    '200': {
      description: 'Legendas WebVTT autorizadas.',
      content: {
        'text/vtt': {
          schema: {
            type: 'string',
            example: 'WEBVTT\n\n00:00.000 --> 00:04.000\nExecucao alinhada.',
          },
        },
      },
    },
    ...errors('400', '401', '404', '500'),
  }

  const download = paths[`${media}/{id}/content`].get
  setParameters(download, [
    { name: 'id', in: 'path', required: true, schema: uuid },
    {
      name: 'Range',
      in: 'header',
      required: false,
      schema: string,
      example: 'bytes=0-1023',
    },
  ])
  const content = Object.fromEntries(
    (mimeEnum.enum as string[]).map((mime) => [mime, { schema: binary }]),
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
    ...errors('400', '401', '404'),
    '416': {
      description: 'Faixa invalida, com resposta sem corpo.',
      headers: contentRange,
    },
  }

  setResponses(
    paths[`${media}/{id}`].delete,
    '200',
    json('Arquivo eliminado pelo titular.', ok),
    ['400', '401', '403', '404', '500'],
  )
  setResponses(
    paths[`${media}/{id}/feedback`].post,
    '201',
    json(
      'Correcao tecnica registrada para midia de performance.',
      object({ feedback: ref('MediaFeedback') }),
    ),
    ['400', '401', '403', '404', '500'],
  )

  const interactionErrors = ['400', '401', '403', '404', '409', '429', '500']
  setResponses(
    paths['/api/contracts/{id}/messages'].get,
    '200',
    json(
      'Mensagens autorizadas da conversa e proximo cursor.',
      object({
        messages: array(ref('Message')),
        nextCursor: nullable(uuid),
      }),
    ),
    interactionErrors,
  )
  setResponses(
    paths['/api/contracts/{id}/messages'].post,
    '201',
    json('Mensagem cifrada registrada.', object({ message: ref('Message') })),
    interactionErrors,
  )
  setResponses(
    paths['/api/contracts/{id}/messages/read'].put,
    '200',
    json('Leitura das mensagens confirmada.', ok),
    interactionErrors,
  )
  setResponses(
    paths['/api/notifications'].get,
    '200',
    json(
      'Notificacoes do destinatario e contagem de nao lidas.',
      object({
        notifications: array(ref('Notification')),
        unread: integer,
      }),
    ),
    ['401', '429', '500'],
  )
  setResponses(
    paths['/api/notifications'].put,
    '200',
    json('Notificacoes marcadas como lidas.', ok),
    ['400', '401', '403', '429', '500'],
  )
  setResponses(
    paths['/api/reviews'].get,
    '200',
    json(
      'Avaliacoes visiveis, media e contagem.',
      object({
        reviews: array(ref('Review')),
        average: number,
        count: integer,
      }),
    ),
    ['400', '401', '429', '500'],
  )
  setResponses(
    paths['/api/reviews'].post,
    '201',
    json('Avaliacao publicada.', object({ review: ref('Review') })),
    [...interactionErrors, '503'],
  )
  setResponses(
    paths['/api/reviews/{id}'].put,
    '200',
    json('Avaliacao atualizada pelo autor.', object({ review: ref('Review') })),
    interactionErrors,
  )
  setResponses(
    paths['/api/reviews/{id}/reply'].post,
    '200',
    json('Resposta do treinador registrada.', object({ review: ref('Review') })),
    interactionErrors,
  )
  setResponses(
    paths['/api/reviews/{id}/report'].post,
    '200',
    json('Denuncia de avaliacao registrada.', ok),
    interactionErrors,
  )
  setResponses(
    paths['/api/admin/reviews'].get,
    '200',
    json(
      'Avaliacoes e denuncias para moderacao administrativa.',
      object({
        reviews: array(ref('Review')),
        reports: array(ref('ReviewReport')),
      }),
    ),
    ['401', '403', '429', '500'],
  )
  setResponses(
    paths['/api/admin/reviews/{id}'].patch,
    '200',
    json('Moderacao aplicada com trilha de auditoria.', object({ review: ref('Review') })),
    interactionErrors,
  )
  setResponses(
    paths['/api/consultations'].get,
    '200',
    json(
      'Agenda e historico de consultorias do participante.',
      object({ consultations: array(ref('Consultation')) }),
    ),
    ['401', '429', '500'],
  )
  setResponses(
    paths['/api/consultations'].post,
    '201',
    json(
      'Consultoria agendada sem conflito de horario.',
      object({ consultation: ref('Consultation') }),
    ),
    interactionErrors,
  )
  setResponses(
    paths['/api/consultations/{id}'].patch,
    '200',
    json(
      'Consultoria atualizada com registro no historico.',
      object({ consultation: ref('Consultation') }),
    ),
    interactionErrors,
  )
  setResponses(
    paths['/api/consultations/{id}/history'].get,
    '200',
    json(
      'Historico de alteracoes da consultoria.',
      object({ history: array(ref('ConsultationHistory')) }),
    ),
    ['400', '401', '404', '429', '500'],
  )
  setResponses(
    paths['/api/consultations/{id}/google-event'].post,
    '200',
    json(
      'Referencia de reuniao externa vinculada a consultoria.',
      object({ consultation: ref('Consultation') }),
    ),
    interactionErrors,
  )

  setResponses(
    paths['/api/admin/billing/jobs'].get,
    '200',
    json(
      'Trabalhos financeiros e eventos pendentes de conciliacao.',
      object({
        jobs: array(
          object({
            id: uuid,
            subscriptionId: nullable(uuid),
            kind: string,
            state: string,
            attempts: integer,
            note: nullable(string),
            updatedAt: dateTime,
          }),
        ),
        pendingEvents: array(
          object({
            id: string,
            event: string,
            attempts: integer,
            note: nullable(string),
            receivedAt: dateTime,
          }),
        ),
      }),
    ),
    ['401', '403', '500'],
  )
  setResponses(
    paths['/api/admin/billing/reconcile'].post,
    '200',
    json('Conciliacao executada e registrada em auditoria.', ok),
    ['401', '403', '500'],
  )
  setResponses(
    paths['/api/billing/config'].get,
    '200',
    json('Configuracao financeira vigente sem segredos.', ref('BillingConfig')),
    ['401', '500'],
  )
  setResponses(
    paths['/api/billing/wallet'].get,
    '200',
    json(
      'Carteira recebedora configurada pelo treinador ou nulo.',
      object({ wallet: nullableRef('BillingWallet') }),
    ),
    ['401', '403', '500'],
  )
  setResponses(
    paths['/api/billing/wallet'].put,
    '200',
    json(
      'Carteira recebedora atualizada.',
      object({ wallet: ref('BillingWallet') }),
    ),
    ['400', '401', '403', '500'],
  )
  setResponses(
    paths['/api/billing/plan'].get,
    '200',
    json(
      'Plano mensal do treinador ou nulo.',
      object({ plan: nullableRef('BillingPlan') }),
    ),
    ['401', '403', '500'],
  )
  setResponses(
    paths['/api/billing/plan'].put,
    '200',
    json('Plano mensal atualizado.', object({ plan: ref('BillingPlan') })),
    ['400', '401', '403', '500'],
  )
  setResponses(
    paths['/api/billing/plans'].get,
    '200',
    json(
      'Planos ativos de treinadores com aprovacao vigente.',
      object({ plans: array(ref('BillingPlan')) }),
    ),
    ['400', '401', '500'],
  )
  setResponses(
    paths['/api/admin/billing/settings'].patch,
    '200',
    json(
      'Parametros financeiros atualizados sob auditoria.',
      object({ config: ref('BillingConfig') }),
    ),
    ['400', '401', '403', '500'],
  )
  setResponses(
    paths['/api/billing/checkout'].post,
    '200',
    json(
      'Assinatura e intencao de checkout hospedado.',
      object({ subscription: ref('BillingSubscription') }),
    ),
    ['400', '401', '403', '404', '409', '502', '503'],
  )
  setResponses(
    paths['/api/billing/summary'].get,
    '200',
    json('Resumo de assinaturas, pagamentos e totais.', ref('BillingSummary')),
    ['401', '500'],
  )
  setResponses(
    paths['/api/billing/subscriptions/{id}/cancel'].post,
    '200',
    json(
      'Cancelamento de renovacao registrado.',
      object({ subscription: ref('BillingSubscription') }),
    ),
    ['400', '401', '403', '404', '409', '500'],
  )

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
    ...errors('400', '401', '429', '503'),
  }
  return document
}
