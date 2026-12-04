import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessaoHelpdesk, podeAdministrarSistema } from "@/lib/helpdesk/session";
import { garantirModelosEmailPadrao } from "@/lib/helpdesk/modelos-email/garantir-padroes";
import { CHAVES_MODELO_EMAIL } from "@/lib/helpdesk/modelos-email/constants";

export async function GET() {
  const sessao = await getSessaoHelpdesk();
  if ("error" in sessao) {
    return NextResponse.json({ error: sessao.error }, { status: sessao.status });
  }
  if (!podeAdministrarSistema(sessao.usuario.permissao)) {
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });
  }

  await garantirModelosEmailPadrao();

  const modelos = await prisma.hdModeloEmail.findMany({
    where: { chave: { in: CHAVES_MODELO_EMAIL } },
    orderBy: { chave: "asc" },
    select: {
      id: true,
      chave: true,
      nome: true,
      descricao: true,
      assunto: true,
      corpoHtml: true,
      ativo: true,
      atualizadoEm: true,
      atualizadoPor: { select: { nome: true } },
    },
  });

  return NextResponse.json({ modelos });
}
