import { prisma } from "@/lib/prisma";
import { CHAVES_MODELO_EMAIL, MODELOS_EMAIL_PADRAO } from "./constants";

/**
 * Garante que exista uma linha no banco para cada um dos 4 modelos de e-mail.
 * Modelos ainda não cadastrados são criados com o conteúdo padrão; os já
 * existentes (editados pelo usuário) não são alterados.
 */
export async function garantirModelosEmailPadrao() {
  const existentes = await prisma.hdModeloEmail.findMany({ select: { chave: true } });
  const chavesExistentes = new Set(existentes.map((m) => m.chave));

  const faltantes = CHAVES_MODELO_EMAIL.filter((chave) => !chavesExistentes.has(chave));
  if (faltantes.length === 0) return;

  await prisma.hdModeloEmail.createMany({
    data: faltantes.map((chave) => {
      const padrao = MODELOS_EMAIL_PADRAO[chave];
      return {
        chave,
        nome: padrao.nome,
        descricao: padrao.descricao,
        assunto: padrao.assuntoPadrao,
        corpoHtml: padrao.corpoHtmlPadrao,
      };
    }),
  });
}
