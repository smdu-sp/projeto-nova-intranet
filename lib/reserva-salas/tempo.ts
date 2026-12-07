/** America/Sao_Paulo não observa horário de verão desde 2019: offset fixo de -3h. */
const BRASIL_UTC_OFFSET_HORAS = 3;

/**
 * Converte um horário informado no formulário (entendido como horário de
 * Brasília) para o instante UTC correspondente, sem depender do fuso horário
 * configurado no servidor. Construir a data com `new Date(ano, mes, dia, h, m)`
 * usa o fuso LOCAL do processo Node; em um servidor rodando em UTC isso grava
 * o horário 3h "adiantado" em relação ao que a pessoa realmente escolheu.
 */
export function dataBrasiliaParaUtc(
  ano: number,
  mes: number,
  dia: number,
  hora: number,
  minuto: number,
): Date {
  return new Date(Date.UTC(ano, mes - 1, dia, hora + BRASIL_UTC_OFFSET_HORAS, minuto, 0));
}
