"use client";

import { useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

type PermissaoItem = {
  id: string;
  nome: string;
  descricao: string | null;
  modulo: string;
  atribuida: boolean;
};

type UsuarioPermissoes = {
  usuario: { id: string; nome: string; login: string; permissao: string; acessoTotal: boolean };
  permissoes: PermissaoItem[];
};

const MODULO_LABEL: Record<string, string> = {
  reserva_salas: "Reserva de Salas",
  avaliacao_limpeza: "Avaliação de Limpeza",
  gestao_pessoas: "Gestão de Pessoas",
  assinatura_email: "Assinatura de E-mail",
  teletrabalho: "Teletrabalho",
};

export function GerenciarPermissoesUsuario({
  usuarioId,
  nome,
}: {
  usuarioId: string;
  nome: string;
}) {
  const [open, setOpen] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [dados, setDados] = useState<UsuarioPermissoes | null>(null);
  const [atualizando, setAtualizando] = useState<string | null>(null);

  async function carregar() {
    setCarregando(true);
    try {
      const res = await fetch(`/api/usuarios/${usuarioId}/permissoes`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro ao carregar permissões");
      setDados(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao carregar permissões");
      setDados(null);
    } finally {
      setCarregando(false);
    }
  }

  function handleOpenChange(novoOpen: boolean) {
    setOpen(novoOpen);
    if (novoOpen) carregar();
  }

  async function alternar(permissaoId: string, atribuida: boolean) {
    if (!dados) return;
    setAtualizando(permissaoId);
    setDados({
      ...dados,
      permissoes: dados.permissoes.map((p) =>
        p.id === permissaoId ? { ...p, atribuida } : p,
      ),
    });
    try {
      const res = await fetch(`/api/usuarios/${usuarioId}/permissoes`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissaoId, atribuida }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Erro ao atualizar permissão");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao atualizar permissão");
      setDados((atual) =>
        atual
          ? {
              ...atual,
              permissoes: atual.permissoes.map((p) =>
                p.id === permissaoId ? { ...p, atribuida: !atribuida } : p,
              ),
            }
          : atual,
      );
    } finally {
      setAtualizando(null);
    }
  }

  const grupos = dados
    ? dados.permissoes.reduce<Record<string, PermissaoItem[]>>((acc, p) => {
        (acc[p.modulo] ??= []).push(p);
        return acc;
      }, {})
    : {};

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <KeyRound className="size-4" />
          Permissões
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Permissões de {nome}</DialogTitle>
          <DialogDescription>
            Marque os módulos e as permissões específicas às quais este usuário terá acesso.
          </DialogDescription>
        </DialogHeader>

        {carregando && (
          <div className="flex items-center justify-center py-8 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
          </div>
        )}

        {!carregando && dados && (
          <>
            {dados.usuario.acessoTotal && (
              <p className="text-xs rounded-md bg-muted/50 border border-border p-2 text-muted-foreground">
                Este usuário tem o perfil <strong>{dados.usuario.permissao}</strong> e já possui
                acesso total a todos os módulos, independente das permissões marcadas abaixo.
              </p>
            )}

            {Object.keys(grupos).length === 0 && (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Nenhuma permissão cadastrada no sistema.
              </p>
            )}

            <ScrollArea className="max-h-[50vh] pr-2">
              <div className="space-y-4">
                {Object.entries(grupos).map(([modulo, permissoes]) => (
                  <div key={modulo} className="space-y-2">
                    <p className="text-sm font-semibold">
                      {MODULO_LABEL[modulo] ?? modulo}
                    </p>
                    <div className="space-y-1.5 border rounded-md p-2">
                      {permissoes.map((p) => (
                        <label
                          key={p.id}
                          className="flex items-start gap-2 text-sm py-1 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            className="mt-0.5 size-4 accent-primary"
                            checked={p.atribuida}
                            disabled={atualizando === p.id}
                            onChange={(e) => alternar(p.id, e.target.checked)}
                          />
                          <span>
                            <span className="font-medium">{p.nome}</span>
                            {p.descricao && (
                              <span className="block text-xs text-muted-foreground">
                                {p.descricao}
                              </span>
                            )}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
