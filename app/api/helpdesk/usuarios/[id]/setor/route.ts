import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessaoHelpdesk } from "@/lib/helpdesk/session";
import { podeGerenciarCategoriasHelpdesk } from "@/lib/permissoes";
import { isTipoChamado } from "@/lib/helpdesk/tipos-chamado";
import { getHelpdeskUserIdMaps } from "@/lib/helpdesk/user-id-maps";
import { mapUsuarioApi } from "@/lib/helpdesk/mappers";
import type { HdTipoChamado } from "@/prisma/generated";

/** Atribui (ou remove) o setor do Help Desk vinculado a um técnico. */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessao = await getSessaoHelpdesk();
    if ("error" in sessao) {
      return NextResponse.json({ error: sessao.error }, { status: sessao.status });
    }

    const { usuario } = sessao;
    if (!podeGerenciarCategoriasHelpdesk(usuario.permissao)) {
      return NextResponse.json(
        { error: "Sem permissão para gerenciar o setor de técnicos" },
        { status: 403 }
      );
    }

    const { id: idParam } = await params;
    const alvoNumId = Number(idParam);
    if (Number.isNaN(alvoNumId)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 });
    }

    const body = await request.json();
    const setorRaw = body.setor;
    if (setorRaw !== null && !isTipoChamado(setorRaw)) {
      return NextResponse.json({ error: "Setor inválido" }, { status: 400 });
    }

    const { numToUuid, uuidToNum } = await getHelpdeskUserIdMaps();
    const alvoUuid = numToUuid.get(alvoNumId);
    if (!alvoUuid) {
      return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });
    }

    const atualizado = await prisma.usuario.update({
      where: { id: alvoUuid },
      data: { hdSetor: (setorRaw ?? null) as HdTipoChamado | null },
      select: {
        id: true,
        login: true,
        nome: true,
        permissao: true,
        email: true,
        telefone: true,
        status: true,
        hdSetor: true,
      },
    });

    return NextResponse.json({ usuario: mapUsuarioApi(atualizado, uuidToNum) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[helpdesk/usuarios/setor PATCH]", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
