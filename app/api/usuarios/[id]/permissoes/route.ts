import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { validarPermissao } from "@/services/permissoes";
import { temAcessoTotalModulos } from "@/lib/permissoes";

/** GET /api/usuarios/[id]/permissoes — catálogo completo de permissões por módulo, com a atribuição do usuário. */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const temPermissao = await validarPermissao("usuarios.importar");
  if (!temPermissao) return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const { id } = await params;
  const usuario = await prisma.usuario.findUnique({
    where: { id },
    select: { id: true, nome: true, login: true, permissao: true, desenvolvedor: true },
  });
  if (!usuario) return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });

  const permissoes = await prisma.permissao.findMany({
    orderBy: [{ modulo: "asc" }, { nome: "asc" }],
    include: { usuarios: { where: { usuarioId: id }, select: { usuarioId: true } } },
  });

  return NextResponse.json({
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      login: usuario.login,
      permissao: usuario.permissao,
      acessoTotal: temAcessoTotalModulos(usuario.permissao, usuario.desenvolvedor),
    },
    permissoes: permissoes.map((p) => ({
      id: p.id,
      nome: p.nome,
      descricao: p.descricao,
      modulo: p.modulo,
      atribuida: p.usuarios.length > 0,
    })),
  });
}

/** PATCH /api/usuarios/[id]/permissoes — atribui ou remove uma permissão do usuário. */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const temPermissao = await validarPermissao("usuarios.importar");
  if (!temPermissao) return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const { id } = await params;
  let body: { permissaoId?: unknown; atribuida?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo inválido" }, { status: 400 });
  }
  const { permissaoId, atribuida } = body;
  if (typeof permissaoId !== "string" || typeof atribuida !== "boolean") {
    return NextResponse.json(
      { error: "permissaoId (string) e atribuida (boolean) são obrigatórios" },
      { status: 400 },
    );
  }

  const usuario = await prisma.usuario.findUnique({ where: { id }, select: { id: true } });
  if (!usuario) return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });

  const permissao = await prisma.permissao.findUnique({ where: { id: permissaoId } });
  if (!permissao) return NextResponse.json({ error: "Permissão não encontrada" }, { status: 404 });

  if (atribuida) {
    await prisma.usuarioPermissao.upsert({
      where: { usuarioId_permissaoId: { usuarioId: id, permissaoId } },
      create: { usuarioId: id, permissaoId },
      update: {},
    });
  } else {
    await prisma.usuarioPermissao.deleteMany({ where: { usuarioId: id, permissaoId } });
  }

  return NextResponse.json({ ok: true });
}
