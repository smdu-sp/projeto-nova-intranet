import type { TipoChamado } from "./tipos-chamado";

/** Permissões que sempre podem editar chamados de qualquer setor. */
const PERMISSOES_SEM_RESTRICAO_SETOR = ["ADM", "DEV", "SUP"];

export function permissaoSemRestricaoSetor(permissao: string): boolean {
  return PERMISSOES_SEM_RESTRICAO_SETOR.includes(permissao);
}

/**
 * Um técnico sem setor configurado (`hdSetor` nulo) não tem restrição — mantém o
 * comportamento anterior à introdução desse vínculo. Só passa a ser restrito a partir
 * do momento em que um ADM/SUP atribui um setor a ele.
 */
export function usuarioPodeEditarAreaChamado(
  permissao: string,
  setorTecnico: TipoChamado | null | undefined,
  area: TipoChamado
): boolean {
  if (permissaoSemRestricaoSetor(permissao)) return true;
  if (!setorTecnico) return true;
  return setorTecnico === area;
}
