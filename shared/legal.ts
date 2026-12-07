export interface LegalSection {
  id: string
  title: string
  paragraphs: string[]
  items?: string[]
}

export interface LegalDocument {
  version: string
  updatedAt: string
  title: string
  summary: string
  sections: LegalSection[]
}

export const LEGAL_VERSION = '2026-11-27'

export const ACADEMIC_IDENTIFICATION = {
  projectName: 'LinkAtletas',
  nature:
    'Projeto Integrador Interdisciplinar II — Curso Superior de Tecnologia em Análise e Desenvolvimento de Sistemas (ADS)',
  institution: 'Faculdade de Tecnologia SENAI Félix Guisard (Taubaté/SP)',
  demand: 'Demanda acadêmica SAGA nº 12871 (Ivi-it)',
  team: 'Equipe LinkAtletas',
  repositoryUrl: 'https://github.com/luccalck/linkatletas',
  commercialStatus:
    'Demonstração acadêmica sem finalidade lucrativa direta e com modo financeiro acadêmico padrão (sem cobrança real). Não há pessoa jurídica empresarial constituída (CNPJ ou endereço comercial próprio) para exploração comercial nesta etapa.',
  pendingTeamDefinitions: [
    'Definição e publicação de e-mail institucional ou canal externo oficial de atendimento ao titular fora da sessão autenticada.',
    'Designação formal de controlador e avaliação de encarregado pelo tratamento de dados pessoais (DPO) antes de eventual abertura pública ou comercial com dados reais.',
    'Aprovação de política definitiva de prazos de retenção legal/contratual e condições comerciais/estorno antes de ativar gateway de pagamento real.',
  ],
} as const

export const CREF_VERIFICATION_GUIDE = {
  reviewer:
    'A conferência do CREF é documental e realizada manualmente pelo perfil administrador da plataforma LinkAtletas, com registro de justificativa, validade e trilha de auditoria. A aprovação é interna e não representa vínculo, parceria ou endosso oficial do Sistema CONFEF/CREFs.',
  states: [
    {
      status: 'unsubmitted',
      label: 'Não enviado',
      meaning:
        'O treinador ainda não enviou número de CREF e comprovante privado. O perfil permanece oculto na busca de atletas.',
    },
    {
      status: 'pending',
      label: 'Aguardando análise (pendente)',
      meaning:
        'O comprovante privado foi recebido e aguarda conferência manual do administrador. Enquanto pendente, o perfil não aparece na busca nem recebe novos vínculos.',
    },
    {
      status: 'approved',
      label: 'Aprovado',
      meaning:
        'O administrador conferiu a documentação enviada e liberou o perfil na descoberta dentro do prazo de validade registrado.',
    },
    {
      status: 'rejected',
      label: 'Recusado / reprovado',
      meaning:
        'A solicitação foi reprovada na conferência manual ou teve a aprovação revogada pelo administrador com justificativa visível ao treinador. O perfil fica oculto na busca e pode enviar nova comprovação válida.',
    },
    {
      status: 'suspended',
      label: 'Suspenso',
      meaning:
        'A aprovação foi suspensa cautelarmente pelo administrador com justificativa auditada, removendo o perfil da busca e bloqueando novas operações até regularização.',
    },
    {
      status: 'expired',
      label: 'Expirado',
      meaning:
        'A data de validade da conferência venceu automaticamente. O treinador precisa enviar documentação atualizada para nova análise.',
    },
  ],
} as const

const privacyPolicyVersion = '2026-12-07.1'

export const PRIVACY_POLICY_SUMMARY = {
  version: privacyPolicyVersion,
  text: 'O LinkAtletas coleta apenas os dados necessários para autenticação, perfil esportivo, verificação de CREF, gestão de vínculos, prescrição/execução de treinos, mensagens, consultorias e avaliações. Dados privados de saúde (isolados por titular no banco), vídeos de performance e comunicações não transacionais dependem de consentimento específico e separado dos Termos de Serviço. Não coletamos CPF nem dados de cartão na plataforma, não utilizamos pixels de publicidade ou analytics de rastreamento, e recursos externos opcionais do Google permanecem desativados até escolha explícita do usuário.',
  retention:
    'Demonstração acadêmica (SENAI, ADS, SAGA 12871). O titular autenticado pode exportar dados em JSON, revogar consentimentos e solicitar o encerramento com a senha atual. A revogação de performance interrompe o acesso assim que a alteração é confirmada. Os arquivos são eliminados do armazenamento em segundo plano, com novas tentativas em caso de falha. O encerramento revoga sessões e tokens, elimina dados privados e anonimiza conta e perfil. Referências mínimas de contratos, registros financeiros conciliados e trilhas de auditoria seguem a retenção aplicável. Backups cifrados têm retenção de sete dias.',
}

export const PRIVACY_POLICY_DOCUMENT: LegalDocument = {
  version: privacyPolicyVersion,
  updatedAt: '07/12/2026',
  title: 'Política de Privacidade e Proteção de Dados (LGPD)',
  summary:
    'Como o projeto acadêmico LinkAtletas coleta, usa, protege, compartilha e elimina dados pessoais.',
  sections: [
    {
      id: 'identificacao',
      title: '1. Identificação do projeto e contexto institucional',
      paragraphs: [
        `${ACADEMIC_IDENTIFICATION.projectName} é um ${ACADEMIC_IDENTIFICATION.nature}, desenvolvido na ${ACADEMIC_IDENTIFICATION.institution} pela ${ACADEMIC_IDENTIFICATION.team}, atendendo à ${ACADEMIC_IDENTIFICATION.demand}.`,
        ACADEMIC_IDENTIFICATION.commercialStatus,
        'A área autenticada de Privacidade oferece exportação, gestão de preferências e encerramento de conta. A equipe ainda precisa definir o canal de atendimento fora da conta e verificar a necessidade de designar um encarregado.',
      ],
    },
    {
      id: 'dados-e-bases-legais',
      title: '2. Dados coletados, finalidades e bases legais (arts. 7º e 11 da LGPD)',
      paragraphs: [
        'Aplicamos o princípio da minimização (art. 6º, III, da LGPD): não solicitamos CPF, RG, endereço residencial, telefone, data de nascimento ou dados de cartão de crédito no cadastro e no uso regular da plataforma.',
      ],
      items: [
        'Conta e autenticação (nome, e-mail, senha protegida por hash scrypt, perfil atleta/treinador e hashes SHA-256 de tokens de sessão/recuperação): criação da conta, controle de acesso e proteção contra fraude — Execução de contrato/procedimentos preliminares (art. 7º, V) e legítimo interesse/segurança (art. 7º, IX).',
        'Perfil esportivo (cidade, apresentação, modalidades, objetivos, nível, disponibilidade, formato de atendimento e valor de referência mensal): cálculo explicável de compatibilidade e descoberta interna entre atletas e treinadores autenticados — Execução de contrato (art. 7º, V). O e-mail e o orçamento do atleta não são exibidos nos cartões de busca.',
        'Regiao aproximada de treinadores no mapa: opcional e condicionada a consentimento separado. Somente a regiao arredondada e compartilhada na descoberta de atletas autenticados e compativeis. A revogacao remove a regiao salva.',
        'Verificação profissional de treinador (número de CREF e nome completo): a consulta ao CONFEF confirma a correspondência na listagem para habilitar a busca. Comprovantes de conferências anteriores ficam cifrados e restritos ao titular e à administração. A finalidade é habilitar o perfil e proteger os usuários contra fraude.',
        'Vínculos, treinos, execuções, mensagens, consultorias e avaliações: prestação do acompanhamento esportivo entre atleta e treinador vinculados, com cifragem em repouso (AES-256-GCM) para notas/métricas de execução, mensagens, descrição de consultorias e feedbacks de mídia — Execução de contrato (art. 7º, V). O administrador não acessa conversas, treinos ou saúde, atuando apenas em avaliações denunciadas.',
        'Dados privados de saúde (altura, peso e anotações pessoais opcionais): armazenamento cifrado em repouso e isolado por política de linha (RLS) exclusivamente para o próprio titular — Consentimento específico e destacado (art. 11, I, da LGPD), separado dos Termos de Serviço.',
        'Vídeos e arquivos de performance esportiva: envio opcional pelo atleta em vínculos ativos, cifrados em blocos no armazenamento privado para análise técnica do treinador — Consentimento específico (art. 7º, I), separado dos Termos de Serviço.',
        'Comunicações opcionais por e-mail: registro de preferência desmarcado por padrão — Consentimento (art. 7º, I). E-mails estritamente transacionais de recuperação e alerta de alteração de senha independem dessa opção por segurança da conta.',
        'Registros financeiros minimizados e logs de auditoria: histórico de assinaturas/pagamentos sem dados de cartão, histórico de consentimentos e decisões administrativas — Cumprimento de obrigação legal/regulatória e exercício regular de direitos (art. 7º, II e VI; art. 16).',
      ],
    },
    {
      id: 'operadores-e-integracoes',
      title: '3. Operadores de infraestrutura e fluxos de dados com terceiros',
      paragraphs: [
        'A aplicação publicada utiliza provedores técnicos com separação entre ambientes de Produção, Preview e desenvolvimento local, sem comercialização ou compartilhamento publicitário de dados pessoais:',
      ],
      items: [
        'Consulta profissional do CONFEF, quando ativa no cadastro ou na renovação da verificação. Apenas o número do CREF segue para a pesquisa. O LinkAtletas compara o nome internamente e registra o resultado da conferência. A resposta bruta não é armazenada.',
        'Vercel (região gru1 — São Paulo): hospedagem HTTPS da aplicação web e execução das rotas da API, com redação de cabeçalhos sensíveis (cookies e tokens) nos registros.',
        'Neon (PostgreSQL gerenciado com TLS verificado): persistência relacional com contas de execução de privilégio mínimo separadas para Produção e Preview e RLS na tabela de saúde.',
        'Tigris (armazenamento S3 privado): guarda exclusivamente objetos cifrados pela aplicação (comprovantes de CREF, mídias de treino/mensagem e backups cifrados em bucket separado).',
        'Brevo (SMTP STARTTLS em Produção): entrega exclusiva de e-mails transacionais de recuperação e alteração de senha; desativado em Preview (ambiente local utiliza Mailpit sem entrega externa).',
        'cron-job.org: disparo periódico autenticado por segredo das rotas internas de manutenção e monitoramento da fila, trafegando apenas contadores técnicos agregados, sem dados pessoais.',
        'Google Identity Services e Google Calendar/Meet (opcional e sob demanda): desativado por padrão; somente quando o usuário autoriza recursos externos e inicia a conexão OAuth, cria evento na agenda do próprio responsável com título genérico, sem enviar e-mail ou anotações privadas da contraparte.',
        'OpenStreetMap: ao abrir o mapa, o navegador solicita as imagens da area visualizada e envia dados tecnicos da conexao. Os nomes e dados de perfil ficam no LinkAtletas.',
        'Asaas (opcional, desativado no modo acadêmico padrão): quando configurado, processa cobranças em ambiente de checkout externo hospedado pelo próprio gateway, descartando dados de cartão e CPF no webhook da plataforma.',
      ],
    },
    {
      id: 'cookies-e-preferencias',
      title: '4. Cookies, armazenamento local e recursos externos',
      paragraphs: [
        'Seguindo o Guia Orientativo sobre Cookies e Proteção de Dados Pessoais da ANPD, distinguimos recursos estritamente necessários dos recursos externos opcionais:',
      ],
      items: [
        'Cookie essencial la_session (1ª parte, HttpOnly, SameSite=Lax, Path=/, Secure em HTTPS, expiração em 12 horas): indispensável para manter a sessão autenticada no navegador. Não utiliza consentimento como base legal e é removido no logout. No aplicativo móvel, utiliza-se token opaco no armazenamento seguro do sistema.',
        'Preferência local la_cookie_preferences (localStorage): armazena apenas sua decisão sobre recursos opcionais no navegador, sem identificador único de rastreamento.',
        'Recursos externos opcionais do Google (desativados por padrão): fontes remotas (fonts.googleapis.com / fonts.gstatic.com) e script Google Identity Services (accounts.google.com/gsi/client) só são carregados se você aceitar os recursos opcionais. Você pode recusar ou revogar essa escolha a qualquer momento no painel de preferências sem perder acesso à conta ou à sessão.',
        'Pixels e analytics: o LinkAtletas não utiliza Google Analytics, Meta Pixel, cookies publicitários nem reprodução incorporada automática de vídeos de terceiros.',
      ],
    },
    {
      id: 'direitos-e-retencao',
      title: '5. Direitos do titular (art. 18 da LGPD), retenção e eliminação',
      paragraphs: [
        'Na área autenticada de Privacidade (web e aplicativo), você exerce diretamente seus direitos de confirmação, acesso, correção (na tela de Perfil), portabilidade/cópia estruturada em JSON ("Exportar meus dados"), gestão e revogação de consentimentos e encerramento de conta.',
        PRIVACY_POLICY_SUMMARY.retention,
      ],
      items: [
        'A exportação JSON inclui os registros disponibilizados ao titular, como denúncias de avaliações que enviou e a lista dos seus anexos ativos. O download de cada anexo exige sessão ativa e as permissões aplicáveis. Conteúdos de outras pessoas e registros de acesso restrito exigem análise individual.',
        'Revogação de saúde: apaga imediatamente o registro cifrado em private_health.',
        'Na revogação de performance, a plataforma interrompe novos acessos aos arquivos, elimina os comentários associados e agenda a remoção dos objetos e das partes temporárias do armazenamento privado.',
        'Sessões e tokens: sessões expiram em 12 horas; links de recuperação de senha valem por 30 minutos (uso único) e são expurgados após expiração; uploads incompletos expiram em 1 hora.',
        'Na web, entre na sua área de atleta ou treinador, abra Privacidade e selecione Excluir conta. Informe sua senha atual, confirme que entende o encerramento permanente e selecione Confirmar exclusão. Você pode cancelar até enviar a confirmação.',
        'Se houver assinatura ainda não encerrada ou conciliada, a conta continua ativa. Regularize a assinatura antes de repetir o pedido. Ao aceitar a exclusão, a plataforma encerra todas as sessões, invalida os links de recuperação, apaga os dados privados de saúde e anonimiza a conta e o perfil. A confirmação na tela de login indica que a conta foi encerrada. A remoção dos arquivos privados pode continuar em segundo plano.',
        'Backups cifrados: snapshots diários cifrados (AES-256-GCM) têm retenção automática de 7 dias no bucket dedicado de recuperação; caso uma restauração operacional seja necessária, pedidos de exclusão posteriores ao snapshot devem ser reaplicados antes da reabertura.',
      ],
    },
  ],
}

export const TERMS_OF_SERVICE_DOCUMENT: LegalDocument = {
  version: LEGAL_VERSION,
  updatedAt: '01/12/2026',
  title: 'Termos de Serviço e Condições de Uso',
  summary:
    'Papéis da plataforma, de atletas, treinadores e administração, regras de convivência, verificação de CREF, modo financeiro acadêmico, cancelamento e diretrizes do CDC.',
  sections: [
    {
      id: 'objeto-e-natureza',
      title: '1. Objeto e natureza acadêmica da plataforma',
      paragraphs: [
        `O LinkAtletas é uma plataforma digital desenvolvida como ${ACADEMIC_IDENTIFICATION.nature} na ${ACADEMIC_IDENTIFICATION.institution} (${ACADEMIC_IDENTIFICATION.demand}), destinada a conectar atletas e treinadores esportivos e apoiar a organização de treinos, feedbacks, agenda e comunicação.`,
        'O aceite destes Termos de Serviço é requisito contratual para criação e uso de conta (art. 7º, V, da LGPD) e é colhido separadamente dos consentimentos opcionais de saúde, vídeos de performance, comunicações e recursos externos.',
      ],
    },
    {
      id: 'papeis-e-responsabilidades',
      title: '2. Papéis da plataforma, atletas, treinadores e administração',
      paragraphs: [
        'Cada perfil possui atribuições e limites técnicos aplicados pela API:',
      ],
      items: [
        'Plataforma LinkAtletas: fornece a infraestrutura tecnológica de descoberta, registro de vínculos, organização de treinos e comunicação privada. A plataforma não prescreve exercícios diretamente, não substitui avaliação médica e não atua como empregadora dos treinadores.',
        'Atletas: comprometem-se a fornecer informações cadastrais verdadeiras, respeitar os limites de saúde e segurança física, utilizar os materiais prescritos apenas para uso pessoal e publicar avaliações honestas somente sobre vínculos reais (após o período mínimo de 7 dias de vínculo ativo).',
        'Treinadores: declaram possuir habilitação profissional regular e vigente perante o Conselho Regional de Educação Física (CREF) para as modalidades ofertadas, respondendo técnica e legalmente pelas prescrições, orientações e feedbacks prestados aos atletas.',
        'Administração: perfil institucional provisionado internamente para acompanhamento e moderação de registros, avaliações denunciadas, solicitações de privacidade e parâmetros operacionais.',
      ],
    },
    {
      id: 'verificacao-cref',
      title: '3. Verificação de CREF',
      paragraphs: [
        'Quando a consulta automática está ativa, a plataforma confere o número do CREF e a correspondência do nome na listagem do CONFEF. A confirmação permite a exibição do perfil nos termos da plataforma. A consulta à listagem não equivale a uma certidão de regularidade ou prova de identidade.',
        'Em ambientes de desenvolvimento e demonstração acadêmica, perfis fictícios de teste são identificados expressamente em sua descrição e não representam habilitação profissional real.',
      ],
      items: [
        'A verificação tem validade interna. O treinador pode fazer nova consulta após o vencimento.',
        'A administração pode suspender ou revogar o acesso do perfil à busca quando necessário, com registro da decisão.',
      ],
    },
    {
      id: 'regras-de-uso',
      title: '4. Regras de uso aceitável e conteúdo enviado',
      paragraphs: [
        'Ao utilizar o site ou o aplicativo móvel, é vedado:',
      ],
      items: [
        'Informar número de CREF pertencente a terceiro, adulterar documentos comprobatórios ou apresentar-se falsamente como profissional habilitado.',
        'Publicar avaliações falsas, ofensivas, discriminatórias ou sem relação com a experiência real do vínculo.',
        'Enviar arquivos maliciosos, conteúdos protegidos por direitos autorais sem autorização ou utilizar dados da contraparte fora da finalidade do acompanhamento esportivo.',
        'Tentar contornar controles de sessão, limites de requisição, isolamento entre perfis ou restrições de acesso a arquivos privados.',
      ],
    },
    {
      id: 'cancelamento-e-reembolso',
      title: '5. Contratação, modo acadêmico, cancelamento e política de reembolso',
      paragraphs: [
        'Funcionamento na versão vigente: a solicitação de contratação enviada pelo atleta registra o interesse e inicia o vínculo somente após o aceite do treinador. Na demonstração atual (BILLING_MODE=academic, padrão em desenvolvimento, Preview e Produção acadêmica), não há cobrança financeira, captura de cartão nem repasse de valores — toda a jornada de vínculo e planos opera de forma gratuita/simulada para fins acadêmicos.',
        'Cancelamento de vínculo e assinatura: atleta e treinador podem encerrar o vínculo pela própria plataforma mediante registro do motivo. Quando o modo de pagamento externo (Asaas) estiver configurado e ativo, o titular pode acionar "Cancelar renovação" na própria tela Financeiro; o cancelamento interrompe cobranças futuras após confirmação do provedor e preserva o acesso durante o período já pago.',
        'Em eventual oferta comercial, o direito de arrependimento deve seguir o art. 49 do CDC e o art. 5º do Decreto nº 7.962/2013. Quando aplicável, o prazo de 7 (sete) dias corridos é contado da assinatura ou do recebimento do produto ou serviço, conforme o caso, com devolução dos valores pagos.',
        'Aplicação prática atual: enquanto a plataforma permanecer em modo acadêmico sem cobrança real, não existem valores cobrados nem estornos financeiros a processar. Antes de qualquer ativação comercial em produção real, o responsável pela operação deverá publicar razão social/CNPJ, endereço e canal de atendimento (art. 2º do Decreto nº 7.962/2013) e homologar o fluxo operacional de estorno imediato junto ao provedor de pagamento.',
      ],
    },
    {
      id: 'propriedade-intelectual',
      title: '6. Propriedade intelectual, marcas e limites da demonstração',
      paragraphs: [
        'O código-fonte, a identidade visual autoral e as ilustrações vetoriais próprias do LinkAtletas pertencem ao projeto acadêmico, observadas as licenças de software livre das bibliotecas utilizadas (como React, Fastify e Lucide sob licenças MIT/ISC).',
        'Menções textuais a SENAI Félix Guisard, Ivi-it, CREF, Asaas e Google Agenda/Meet têm caráter estritamente nominativo, descritivo e referencial, sem uso de brasões/logotipos de terceiros e sem implicar endosso comercial ou institucional externo.',
      ],
    },
  ],
}
