import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Layout } from "@/prisma/generated";
import { validarPermissao } from "@/services/permissoes";

const select = {
  id: true,
  nome: true,
  andar: true,
  numero: true,
  lotacao: true,
  layout: true,
  ativo: true,
  layoutFotos: {
    select: { id: true, descricao: true, imagemUrl: true, ordem: true },
    orderBy: [{ ordem: "asc" as const }, { criadoEm: "asc" as const }],
  },
  mobiliarios: {
    select: { id: true, nome: true, quantidade: true },
    orderBy: { nome: "asc" as const },
  },
  midias: {
    select: { id: true, nome: true, quantidade: true },
    orderBy: { nome: "asc" as const },
  },
};

type ItemPayload = { nome?: string; quantidade?: number };

function normalizarItens(items: unknown): { nome: string; quantidade: number }[] {
  if (!Array.isArray(items)) return [];
  const normalizados = items
    .map((item) => {
      const raw = (item ?? {}) as ItemPayload;
      const nome = typeof raw.nome === "string" ? raw.nome.trim() : "";
      const quantidade =
        typeof raw.quantidade === "number" &&
          Number.isFinite(raw.quantidade) &&
          raw.quantidade > 0
          ? Math.trunc(raw.quantidade)
          : 0;
      if (!nome || quantidade <= 0) return null;
      return { nome, quantidade };
    })
    .filter((x): x is { nome: string; quantidade: number } => !!x);

  const mapa = new Map<string, number>();
  for (const item of normalizados) {
    mapa.set(item.nome, (mapa.get(item.nome) ?? 0) + item.quantidade);
  }
  return Array.from(mapa.entries()).map(([nome, quantidade]) => ({ nome, quantidade }));
}

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const temPermissao = await validarPermissao(
    "reserva_salas.salas_reserva.visualizar",
  );
  if (!temPermissao) return NextResponse.json({ error: "Sem permissão" }, { status: 403 });
  const lista = await prisma.salaReserva.findMany({
    orderBy: { nome: "asc" },
    select,
  });
  return NextResponse.json(lista);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const temPermissao = await validarPermissao(
    "reserva_salas.salas_reserva.criar",
  );
  if (!temPermissao) return NextResponse.json({ error: "Sem permissão" }, { status: 403 });
  let body: {
    nome?: string;
    andar?: string;
    numero?: string;
    lotacao?: number;
    layout?: string;
    mobiliarios?: ItemPayload[];
    midias?: ItemPayload[];
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Corpo da requisição inválido" },
      { status: 400 }
    );
  }
  const nome = typeof body.nome === "string" ? body.nome.trim() : "";
  if (!nome) {
    return NextResponse.json(
      { error: "Nome da sala é obrigatório" },
      { status: 400 }
    );
  }
  const existente = await prisma.salaReserva.findFirst({
    where: { nome },
  });
  if (existente) {
    return NextResponse.json(
      { error: "Já existe uma sala com este nome" },
      { status: 409 }
    );
  }
  const andar = typeof body.andar === "string" ? body.andar.trim() || null : null;
  const numero = typeof body.numero === "string" ? body.numero.trim() || null : null;
  const lotacao =
    typeof body.lotacao === "number" && Number.isFinite(body.lotacao) && body.lotacao > 0
      ? Math.trunc(body.lotacao)
      : null;
  const layoutRaw = typeof body.layout === "string" ? body.layout.trim().toUpperCase() : "";
  const layout: Layout | null =
    layoutRaw === "FIXO" || layoutRaw === "MOVEL" ? (layoutRaw as Layout) : null;
  const mobiliarios = normalizarItens(body.mobiliarios);
  const midias = normalizarItens(body.midias);

  const sala = await prisma.salaReserva.create({
    data: {
      nome,
      andar,
      numero,
      lotacao,
      layout,
      mobiliarios: {
        create: mobiliarios.map((item) => ({
          nome: item.nome,
          quantidade: item.quantidade,
        })),
      },
      midias: {
        create: midias.map((item) => ({
          nome: item.nome,
          quantidade: item.quantidade,
        })),
      },
    },
    select,
  });
  return NextResponse.json(sala, { status: 201 });
}
