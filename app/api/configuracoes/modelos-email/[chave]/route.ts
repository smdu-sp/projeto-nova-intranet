import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessaoHelpdesk, podeAdministrarSistema } from "@/lib/helpdesk/session";
import { garantirModelosEmailPadrao } from "@/lib/helpdesk/modelos-email/garantir-padroes";
import { isChaveModeloEmail, MODELOS_EMAIL_PADRAO } from "@/lib/helpdesk/modelos-email/constants";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ chave: string }> }
) {
  const sessao = await getSessaoHelpdesk();
  if ("error" in sessao) {
    return NextResponse.json({ error: sessao.error }, { status: sessao.status });
  }
  if (!podeAdministrarSistema(sessao.usuario.permissao)) {
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });
  }

  const { chave } = await params;
  if (!isChaveModeloEmail(chave)) {
    return NextResponse.json({ error: "Modelo de e-mail inválido" }, { status: 400 });
  }

  await garantirModelosEmailPadrao();

  const body = await request.json();

  if (body.restaurarPadrao === true) {
    const padrao = MODELOS_EMAIL_PADRAO[chave];
    const atualizado = await prisma.hdModeloEmail.update({
      where: { chave },
      data: {
        assunto: padrao.assuntoPadrao,
        corpoHtml: padrao.corpoHtmlPadrao,
        ativo: true,
        atualizadoPorId: sessao.usuario.id,
      },
    });
    return NextResponse.json({ modelo: atualizado });
  }

  const data: { assunto?: string; corpoHtml?: string; ativo?: boolean; atualizadoPorId?: string } = {};

  if (typeof body.assunto === "string" && body.assunto.trim()) data.assunto = body.assunto.trim();
  if (typeof body.corpoHtml === "string" && body.corpoHtml.trim()) data.corpoHtml = body.corpoHtml;
  if (typeof body.ativo === "boolean") data.ativo = body.ativo;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nada para atualizar" }, { status: 400 });
  }

  data.atualizadoPorId = sessao.usuario.id;

  const atualizado = await prisma.hdModeloEmail.update({
    where: { chave },
    data,
  });

  return NextResponse.json({ modelo: atualizado });
}
