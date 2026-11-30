"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MODELOS_EMAIL_PADRAO, substituirVariaveis } from "@/lib/helpdesk/modelos-email/constants";
import type { HdChaveModeloEmail } from "@/prisma/generated";

type ModeloEmail = {
  id: number;
  chave: HdChaveModeloEmail;
  nome: string;
  descricao: string | null;
  assunto: string;
  corpoHtml: string;
  ativo: boolean;
  atualizadoEm: string;
  atualizadoPor: { nome: string } | null;
};

export function ModelosEmailContent() {
  const [modelos, setModelos] = useState<ModeloEmail[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [editando, setEditando] = useState<ModeloEmail | null>(null);

  function carregar() {
    setCarregando(true);
    fetch("/api/configuracoes/modelos-email")
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setModelos(data.modelos ?? []);
      })
      .catch((e) => setErro(String(e)))
      .finally(() => setCarregando(false));
  }

  useEffect(() => {
    carregar();
  }, []);

  return (
    <div className="w-full px-0 md:px-8 pb-20 md:pb-14 md:container mx-auto">
      <h1 className="text-xl md:text-2xl font-bold">Modelos de e-mail</h1>
      <p className="text-sm text-muted-foreground mt-2 max-w-3xl">
        Modelos usados nas notificações automáticas do Help Desk. Use os placeholders{" "}
        <code className="text-xs bg-muted px-1 py-0.5 rounded">{"{{variavel}}"}</code> no assunto e
        no corpo — eles são substituídos pelos dados reais do chamado no momento do envio.
      </p>
      {erro && <p className="text-sm text-red-600 mt-4">{erro}</p>}

      {carregando ? (
        <p className="text-sm text-muted-foreground mt-6">Carregando...</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 mt-6">
          {modelos.map((modelo) => (
            <Card key={modelo.chave} className={modelo.ativo ? "" : "opacity-60"}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base">{modelo.nome}</CardTitle>
                  <Badge variant={modelo.ativo ? "default" : "secondary"}>
                    {modelo.ativo ? "Ativo" : "Inativo"}
                  </Badge>
                </div>
                <CardDescription>{modelo.descricao}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Assunto atual</p>
                <p className="text-sm truncate">{modelo.assunto}</p>
              </CardContent>
              <CardFooter className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  {modelo.atualizadoPor
                    ? `Editado por ${modelo.atualizadoPor.nome}`
                    : "Nunca editado"}
                </span>
                <Button size="sm" onClick={() => setEditando(modelo)}>
                  Editar
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {editando && (
        <EditorModeloEmail
          modelo={editando}
          onFechar={() => setEditando(null)}
          onSalvo={(atualizado) => {
            setModelos((prev) => prev.map((m) => (m.chave === atualizado.chave ? atualizado : m)));
            setEditando(null);
          }}
        />
      )}
    </div>
  );
}

function EditorModeloEmail({
  modelo,
  onFechar,
  onSalvo,
}: {
  modelo: ModeloEmail;
  onFechar: () => void;
  onSalvo: (modelo: ModeloEmail) => void;
}) {
  const [assunto, setAssunto] = useState(modelo.assunto);
  const [corpoHtml, setCorpoHtml] = useState(modelo.corpoHtml);
  const [ativo, setAtivo] = useState(modelo.ativo);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const definicao = MODELOS_EMAIL_PADRAO[modelo.chave];

  async function salvar(corpo: { assunto?: string; corpoHtml?: string; ativo?: boolean; restaurarPadrao?: boolean }) {
    setSalvando(true);
    setErro(null);
    try {
      const r = await fetch(`/api/configuracoes/modelos-email/${modelo.chave}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error ?? "Erro ao salvar");
      onSalvo(data.modelo);
    } catch (e) {
      setErro(String(e instanceof Error ? e.message : e));
    } finally {
      setSalvando(false);
    }
  }

  function restaurarPadrao() {
    if (!confirm("Restaurar o assunto e o corpo deste modelo para o padrão do sistema?")) return;
    salvar({ restaurarPadrao: true }).then(() => {
      setAssunto(definicao.assuntoPadrao);
      setCorpoHtml(definicao.corpoHtmlPadrao);
    });
  }

  const previewAssunto = substituirVariaveis(assunto, definicao.amostra);
  const previewHtml = substituirVariaveis(corpoHtml, definicao.amostra);

  return (
    <Dialog open onOpenChange={(open) => !open && onFechar()}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{modelo.nome}</DialogTitle>
          <DialogDescription>{modelo.descricao}</DialogDescription>
        </DialogHeader>

        {erro && <p className="text-sm text-red-600">{erro}</p>}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-4">
            <div>
              <Label htmlFor="assunto">Assunto</Label>
              <Input id="assunto" value={assunto} onChange={(e) => setAssunto(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="corpo">Corpo (HTML)</Label>
              <Textarea
                id="corpo"
                value={corpoHtml}
                onChange={(e) => setCorpoHtml(e.target.value)}
                className="mt-1 font-mono text-xs h-80"
              />
            </div>
            <div>
              <Label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} />
                Modelo ativo (enviar este e-mail)
              </Label>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Variáveis disponíveis</p>
              <div className="flex flex-wrap gap-1.5">
                {definicao.variaveis.map((v) => (
                  <Badge key={v.chave} variant="outline" title={v.descricao} className="font-mono text-[11px]">
                    {`{{${v.chave}}}`}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Pré-visualização (com dados de exemplo)
            </p>
            <p className="text-sm font-medium border rounded-md px-3 py-2 bg-muted/40">
              {previewAssunto}
            </p>
            <iframe
              title="Pré-visualização do e-mail"
              srcDoc={previewHtml}
              sandbox=""
              className="w-full h-80 border rounded-md bg-white"
            />
          </div>
        </div>

        <DialogFooter className="flex items-center justify-between sm:justify-between">
          <Button type="button" variant="ghost" onClick={restaurarPadrao} disabled={salvando}>
            Restaurar padrão
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onFechar} disabled={salvando}>
              Cancelar
            </Button>
            <Button type="button" onClick={() => salvar({ assunto, corpoHtml, ativo })} disabled={salvando}>
              {salvando ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
