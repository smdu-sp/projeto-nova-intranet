export const PREFIXO_MOTIVO_TERCEIROS = "Motivo do envio para terceiros:";
const PREFIXO_MOTIVO_PRODAM_LEGADO = "Motivo do envio para PRODAM:";

export function textoMotivoProdam(motivo: string): string {
  return `${PREFIXO_MOTIVO_TERCEIROS}\n${motivo.trim()}`;
}

export function isMensagemMotivoProdam(texto: string): boolean {
  const t = texto.trimStart();
  return t.startsWith(PREFIXO_MOTIVO_TERCEIROS) || t.startsWith(PREFIXO_MOTIVO_PRODAM_LEGADO);
}
