import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { validarPermissao } from "@/services/permissoes";
import type { Prisma } from "@/prisma/generated";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const temPermissao = await validarPermissao("usuarios.importar");
  if (!temPermissao) return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const pagina = Math.max(1, Number(request.nextUrl.searchParams.get("pagina")) || 1);
  const limite = Math.max(1, Number(request.nextUrl.searchParams.get("limite")) || 10);
  const busca = request.nextUrl.searchParams.get("busca")?.trim() || "";

  const where: Prisma.UsuarioWhereInput = busca
    ? { OR: [{ nome: { contains: busca } }, { login: { contains: busca } }] }
    : {};

  const total = await prisma.usuario.count({ where });
  const itens = await prisma.usuario.findMany({
    where,
    orderBy: { nome: "asc" },
    skip: (pagina - 1) * limite,
    take: limite,
    select: {
      id: true,
      nome: true,
      login: true,
      email: true,
      telefone: true,
      permissao: true,
      coordenadoriaId: true,
      coordenadoria: { select: { id: true, nome: true } },
    },
  });

  return NextResponse.json({ itens, total });
}
