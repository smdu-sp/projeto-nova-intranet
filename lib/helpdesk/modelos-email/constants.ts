import type { HdChaveModeloEmail } from "@/prisma/generated";

export const CHAVES_MODELO_EMAIL: HdChaveModeloEmail[] = [
  "chamado_aberto",
  "chamado_atualizado",
  "chamado_resolvido",
  "acesso_solicitado",
];

export function isChaveModeloEmail(valor: unknown): valor is HdChaveModeloEmail {
  return typeof valor === "string" && CHAVES_MODELO_EMAIL.includes(valor as HdChaveModeloEmail);
}

type DefinicaoModeloEmail = {
  chave: HdChaveModeloEmail;
  nome: string;
  descricao: string;
  /** Placeholders disponíveis no assunto/corpo, no formato {{variavel}}. */
  variaveis: { chave: string; descricao: string }[];
  /** Valores de exemplo usados na pré-visualização dentro da tela de modelos. */
  amostra: Record<string, string>;
  assuntoPadrao: string;
  corpoHtmlPadrao: string;
};

const RODAPE =
  '<p style="color:#6b7280; font-size:12px; margin-top:24px;">Este é um e-mail automático do Help Desk, não é necessário responder.</p>';

const BOTAO = (href: string, texto: string, cor = "#2563eb") =>
  `<a href="${href}" style="background:${cor}; color:#fff; padding:10px 18px; border-radius:6px; text-decoration:none; display:inline-block;">${texto}</a>`;

export const MODELOS_EMAIL_PADRAO: Record<HdChaveModeloEmail, DefinicaoModeloEmail> = {
  chamado_aberto: {
    chave: "chamado_aberto",
    nome: "Confirmação de abertura de chamado",
    descricao: "Enviado ao solicitante assim que o chamado é registrado.",
    variaveis: [
      { chave: "numero_chamado", descricao: "Número do chamado" },
      { chave: "titulo", descricao: "Título do chamado" },
      { chave: "solicitante", descricao: "Nome do solicitante" },
      { chave: "categoria", descricao: "Categoria do chamado" },
      { chave: "unidade", descricao: "Unidade do solicitante" },
      { chave: "prioridade", descricao: "Prioridade do chamado" },
      { chave: "data_abertura", descricao: "Data/hora de abertura" },
      { chave: "link_chamado", descricao: "Link para acompanhar o chamado" },
    ],
    amostra: {
      numero_chamado: "1532",
      titulo: "Computador não liga",
      solicitante: "Maria Souza",
      categoria: "Suporte Técnico > Hardware",
      unidade: "Secretaria Municipal de Finanças",
      prioridade: "Média",
      data_abertura: "29/10/2026 09:15",
      link_chamado: "https://intranet.exemplo.gov.br/helpdesk/chamados/1532",
    },
    assuntoPadrao: "[Help Desk] Chamado #{{numero_chamado}} aberto — {{titulo}}",
    corpoHtmlPadrao: `<div style="font-family: Arial, sans-serif; color:#1f2937; max-width:600px;">
  <h2 style="color:#111827;">Chamado registrado com sucesso</h2>
  <p>Olá, {{solicitante}},</p>
  <p>Seu chamado foi aberto e já está na fila de atendimento.</p>
  <table style="width:100%; border-collapse:collapse; margin:16px 0;">
    <tr><td style="padding:4px 0; color:#6b7280;">Número</td><td style="padding:4px 0;"><strong>#{{numero_chamado}}</strong></td></tr>
    <tr><td style="padding:4px 0; color:#6b7280;">Título</td><td style="padding:4px 0;">{{titulo}}</td></tr>
    <tr><td style="padding:4px 0; color:#6b7280;">Categoria</td><td style="padding:4px 0;">{{categoria}}</td></tr>
    <tr><td style="padding:4px 0; color:#6b7280;">Unidade</td><td style="padding:4px 0;">{{unidade}}</td></tr>
    <tr><td style="padding:4px 0; color:#6b7280;">Prioridade</td><td style="padding:4px 0;">{{prioridade}}</td></tr>
    <tr><td style="padding:4px 0; color:#6b7280;">Aberto em</td><td style="padding:4px 0;">{{data_abertura}}</td></tr>
  </table>
  <p>Você pode acompanhar o andamento pelo link abaixo:</p>
  <p>${BOTAO("{{link_chamado}}", "Acompanhar chamado")}</p>
  ${RODAPE}
</div>`,
  },

  chamado_atualizado: {
    chave: "chamado_atualizado",
    nome: "Atualização / mudança de status / atribuição",
    descricao:
      "Enviado quando o chamado muda de status, recebe uma atualização ou é atribuído a um técnico.",
    variaveis: [
      { chave: "numero_chamado", descricao: "Número do chamado" },
      { chave: "titulo", descricao: "Título do chamado" },
      { chave: "solicitante", descricao: "Nome do solicitante" },
      { chave: "status_anterior", descricao: "Status anterior" },
      { chave: "status_atual", descricao: "Status atual" },
      { chave: "tecnico_responsavel", descricao: "Técnico responsável/atribuído" },
      { chave: "mensagem", descricao: "Mensagem/atualização registrada no chamado" },
      { chave: "data_atualizacao", descricao: "Data/hora da atualização" },
      { chave: "link_chamado", descricao: "Link para acompanhar o chamado" },
    ],
    amostra: {
      numero_chamado: "1532",
      titulo: "Computador não liga",
      solicitante: "Maria Souza",
      status_anterior: "Aberto",
      status_atual: "Em atendimento",
      tecnico_responsavel: "João Pereira",
      mensagem: "O técnico João Pereira assumiu o chamado e iniciou o diagnóstico.",
      data_atualizacao: "29/10/2026 10:40",
      link_chamado: "https://intranet.exemplo.gov.br/helpdesk/chamados/1532",
    },
    assuntoPadrao: "[Help Desk] Chamado #{{numero_chamado}} atualizado — {{status_atual}}",
    corpoHtmlPadrao: `<div style="font-family: Arial, sans-serif; color:#1f2937; max-width:600px;">
  <h2 style="color:#111827;">Atualização no seu chamado</h2>
  <p>Olá, {{solicitante}},</p>
  <p>Houve uma atualização no chamado <strong>#{{numero_chamado}} — {{titulo}}</strong>.</p>
  <table style="width:100%; border-collapse:collapse; margin:16px 0;">
    <tr><td style="padding:4px 0; color:#6b7280;">Status anterior</td><td style="padding:4px 0;">{{status_anterior}}</td></tr>
    <tr><td style="padding:4px 0; color:#6b7280;">Status atual</td><td style="padding:4px 0;"><strong>{{status_atual}}</strong></td></tr>
    <tr><td style="padding:4px 0; color:#6b7280;">Responsável</td><td style="padding:4px 0;">{{tecnico_responsavel}}</td></tr>
    <tr><td style="padding:4px 0; color:#6b7280;">Data</td><td style="padding:4px 0;">{{data_atualizacao}}</td></tr>
  </table>
  <p>{{mensagem}}</p>
  <p>${BOTAO("{{link_chamado}}", "Ver chamado")}</p>
  ${RODAPE}
</div>`,
  },

  chamado_resolvido: {
    chave: "chamado_resolvido",
    nome: "Chamado solucionado (confirmação e avaliação)",
    descricao:
      "Enviado quando o chamado é resolvido, solicitando ao solicitante que confirme a solução e avalie o atendimento.",
    variaveis: [
      { chave: "numero_chamado", descricao: "Número do chamado" },
      { chave: "titulo", descricao: "Título do chamado" },
      { chave: "solicitante", descricao: "Nome do solicitante" },
      { chave: "tecnico_responsavel", descricao: "Técnico que solucionou" },
      { chave: "resolucao", descricao: "Texto da solução registrada" },
      { chave: "data_resolucao", descricao: "Data/hora da resolução" },
      { chave: "prazo_confirmacao_dias", descricao: "Prazo em dias para confirmar" },
      { chave: "link_confirmar", descricao: "Link para confirmar a solução" },
      { chave: "link_avaliar", descricao: "Link para avaliar o atendimento" },
    ],
    amostra: {
      numero_chamado: "1532",
      titulo: "Computador não liga",
      solicitante: "Maria Souza",
      tecnico_responsavel: "João Pereira",
      resolucao: "Fonte de alimentação substituída. Equipamento testado e funcionando normalmente.",
      data_resolucao: "29/10/2026 15:20",
      prazo_confirmacao_dias: "3",
      link_confirmar: "https://intranet.exemplo.gov.br/helpdesk/chamados/1532/confirmar",
      link_avaliar: "https://intranet.exemplo.gov.br/helpdesk/chamados/1532/avaliar",
    },
    assuntoPadrao: "[Help Desk] Chamado #{{numero_chamado}} solucionado — confirme o atendimento",
    corpoHtmlPadrao: `<div style="font-family: Arial, sans-serif; color:#1f2937; max-width:600px;">
  <h2 style="color:#111827;">Seu chamado foi solucionado</h2>
  <p>Olá, {{solicitante}},</p>
  <p>O chamado <strong>#{{numero_chamado}} — {{titulo}}</strong> foi marcado como solucionado por {{tecnico_responsavel}} em {{data_resolucao}}.</p>
  <p style="background:#f3f4f6; padding:12px; border-radius:6px;"><strong>Solução registrada:</strong><br>{{resolucao}}</p>
  <p>Por favor, confirme se o problema foi realmente resolvido e avalie o atendimento. Caso não confirme em até {{prazo_confirmacao_dias}} dia(s), o chamado será encerrado automaticamente.</p>
  <p>
    ${BOTAO("{{link_confirmar}}", "Confirmar solução", "#16a34a")}
    &nbsp;
    ${BOTAO("{{link_avaliar}}", "Avaliar atendimento")}
  </p>
  ${RODAPE}
</div>`,
  },

  acesso_solicitado: {
    chave: "acesso_solicitado",
    nome: "Solicitação de acesso — coordenador/diretor",
    descricao:
      "Enviado ao coordenador/diretor responsável quando uma solicitação de acesso a sistema é registrada, pedindo ciência/autorização.",
    variaveis: [
      { chave: "numero_chamado", descricao: "Número do chamado" },
      { chave: "beneficiario", descricao: "Nome do beneficiário do acesso" },
      { chave: "rf_beneficiario", descricao: "RF do beneficiário" },
      { chave: "sistema", descricao: "Sistema cujo acesso foi solicitado" },
      { chave: "tipo_permissao", descricao: "Tipo de permissão solicitada" },
      { chave: "unidade", descricao: "Unidade do beneficiário" },
      { chave: "coordenadoria", descricao: "Coordenadoria do beneficiário" },
      { chave: "ponto_focal", descricao: "Nome do ponto focal que solicitou" },
      { chave: "rf_ponto_focal", descricao: "RF do ponto focal" },
      { chave: "observacao", descricao: "Observação registrada na solicitação" },
      { chave: "prazo_dias", descricao: "Prazo em dias para negar a solicitação" },
      { chave: "link_negar", descricao: "Link para registrar a negativa" },
    ],
    amostra: {
      numero_chamado: "1540",
      beneficiario: "Carlos Mendes",
      rf_beneficiario: "123456",
      sistema: "SEI",
      tipo_permissao: "Usuário comum",
      unidade: "Secretaria Municipal de Finanças",
      coordenadoria: "Coordenadoria de Tecnologia",
      ponto_focal: "Ana Lima",
      rf_ponto_focal: "654321",
      observacao: "Necessário para atuar no novo processo de licenciamento.",
      prazo_dias: "2",
      link_negar: "https://intranet.exemplo.gov.br/helpdesk/chamados/acesso-sistemas/1540/negar",
    },
    assuntoPadrao: "[Help Desk] Solicitação de acesso — {{sistema}} — RF {{rf_beneficiario}}",
    corpoHtmlPadrao: `<div style="font-family: Arial, sans-serif; color:#1f2937; max-width:600px;">
  <h2 style="color:#111827;">Solicitação de acesso a sistema</h2>
  <p>Foi registrada uma solicitação de acesso que requer sua ciência como coordenador(a)/diretor(a).</p>
  <table style="width:100%; border-collapse:collapse; margin:16px 0;">
    <tr><td style="padding:4px 0; color:#6b7280;">Chamado</td><td style="padding:4px 0;">#{{numero_chamado}}</td></tr>
    <tr><td style="padding:4px 0; color:#6b7280;">Beneficiário</td><td style="padding:4px 0;">{{beneficiario}} (RF {{rf_beneficiario}})</td></tr>
    <tr><td style="padding:4px 0; color:#6b7280;">Sistema</td><td style="padding:4px 0;">{{sistema}}</td></tr>
    <tr><td style="padding:4px 0; color:#6b7280;">Tipo de permissão</td><td style="padding:4px 0;">{{tipo_permissao}}</td></tr>
    <tr><td style="padding:4px 0; color:#6b7280;">Unidade / Coordenadoria</td><td style="padding:4px 0;">{{unidade}} — {{coordenadoria}}</td></tr>
    <tr><td style="padding:4px 0; color:#6b7280;">Solicitado por (ponto focal)</td><td style="padding:4px 0;">{{ponto_focal}} (RF {{rf_ponto_focal}})</td></tr>
    <tr><td style="padding:4px 0; color:#6b7280;">Observação</td><td style="padding:4px 0;">{{observacao}}</td></tr>
  </table>
  <p>Se a solicitação <strong>NÃO</strong> for autorizada, acesse o sistema e registre a negativa:</p>
  <p>${BOTAO("{{link_negar}}", "Registrar negativa", "#dc2626")}</p>
  <p>Caso não haja negativa em até {{prazo_dias}} dia(s), a solicitação será considerada autorizada automaticamente.</p>
  ${RODAPE}
</div>`,
  },
};

/** Substitui placeholders {{variavel}} pelos valores informados. Chaves ausentes ficam em branco. */
export function substituirVariaveis(texto: string, valores: Record<string, string>): string {
  return texto.replace(/{{\s*([a-zA-Z0-9_]+)\s*}}/g, (_match, chave) => valores[chave] ?? "");
}
