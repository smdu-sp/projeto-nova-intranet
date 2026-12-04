'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cancelarReserva } from '../../actions';

export type ReservaRow = {
  id: string;
  salaNome: string;
  coordenadoriaNome: string | null;
  inicio: string;
  fim: string;
  titulo: string | null;
  layoutEscolhidoDescricao: string | null;
  motivoCancelamento: string | null;
  status: 'SOLICITADO' | 'APROVADO' | 'CANCELADO';
};

function formatarData(d: string) {
  return new Date(d).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function formatarHorario(d: string) {
  return new Date(d).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function BadgeStatus({ status }: { status: ReservaRow['status'] }) {
  if (status === 'SOLICITADO') {
    return (
      <Badge variant="secondary" className="font-normal">
        Aguardando aprovação
      </Badge>
    );
  }
  if (status === 'APROVADO') {
    return (
      <Badge variant="default" className="font-normal">
        Aprovada
      </Badge>
    );
  }
  return (
    <Badge variant="destructive" className="font-normal">
      Cancelada
    </Badge>
  );
}

function CelulaCancelar({
  reserva,
}: {
  reserva: Pick<ReservaRow, 'id' | 'status' | 'fim'>;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [dialogAberto, setDialogAberto] = useState(false);
  const [motivo, setMotivo] = useState('');
  const podeCancelar =
    reserva.status !== 'CANCELADO' && new Date(reserva.fim).getTime() > Date.now();

  function fecharDialog() {
    setDialogAberto(false);
    setMotivo('');
    setErro(null);
  }

  async function handleCancelar() {
    const motivoInformado = motivo.trim();
    if (!motivoInformado) {
      setErro('Informe o motivo do cancelamento.');
      return;
    }

    setErro(null);
    setLoading(true);
    const result = await cancelarReserva(reserva.id, motivoInformado);
    setLoading(false);
    if (result.erro) {
      setErro(result.erro);
      return;
    }
    fecharDialog();
    router.refresh();
  }

  if (!podeCancelar) return null;

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          setErro(null);
          setMotivo('');
          setDialogAberto(true);
        }}
      >
        Cancelar
      </Button>
      <Dialog
        open={dialogAberto}
        onOpenChange={(aberto) => {
          if (!aberto && !loading) fecharDialog();
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cancelar reserva</DialogTitle>
            <DialogDescription>
              Informe o motivo para cancelar esta reserva. A justificativa ficará registrada.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor={`motivo-cancelamento-${reserva.id}`}>
              Motivo do cancelamento *
            </Label>
            <Textarea
              id={`motivo-cancelamento-${reserva.id}`}
              placeholder="Descreva o motivo do cancelamento..."
              value={motivo}
              onChange={(event) => setMotivo(event.target.value)}
              rows={3}
              required
              disabled={loading}
            />
            {erro && (
              <p role="alert" className="text-sm text-destructive">
                {erro}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={fecharDialog}
              disabled={loading}
            >
              Voltar
            </Button>
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  className="inline-flex"
                  tabIndex={!motivo.trim() && !loading ? 0 : undefined}
                >
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleCancelar}
                    disabled={loading || !motivo.trim()}
                  >
                    {loading ? 'Cancelando...' : 'Confirmar cancelamento'}
                  </Button>
                </span>
              </TooltipTrigger>
              {!motivo.trim() && (
                <TooltipContent>
                  Informe o motivo do cancelamento para habilitar este botão.
                </TooltipContent>
              )}
            </Tooltip>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export const columns: ColumnDef<ReservaRow>[] = [
  {
    accessorKey: 'salaNome',
    header: 'Sala',
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => <BadgeStatus status={row.original.status} />,
  },
  {
    accessorKey: 'inicio',
    header: 'Data',
    cell: ({ row }) => formatarData(row.original.inicio),
  },
  {
    accessorKey: 'inicio',
    id: 'horario',
    header: 'Horário',
    cell: ({ row }) =>
      `${formatarHorario(row.original.inicio)} – ${formatarHorario(row.original.fim)}`,
  },
  {
    accessorKey: 'coordenadoriaNome',
    header: 'Coordenadoria',
    cell: ({ row }) => row.original.coordenadoriaNome ?? '—',
  },
  {
    accessorKey: 'titulo',
    header: 'Título',
    cell: ({ row }) => row.original.titulo ?? '—',
  },
  {
    accessorKey: 'layoutEscolhidoDescricao',
    id: 'layout',
    header: 'Layout',
    cell: ({ row }) => row.original.layoutEscolhidoDescricao ?? '—',
  },
  {
    accessorKey: 'motivoCancelamento',
    header: 'Motivo do cancelamento',
    cell: ({ row }) =>
      row.original.status === 'CANCELADO'
        ? row.original.motivoCancelamento?.trim() || '—'
        : '—',
  },
  {
    accessorKey: 'id',
    id: 'acoes',
    header: () => <p className="text-center">Ações</p>,
    cell: ({ row }) => (
      <div className="flex justify-center">
        <CelulaCancelar reserva={row.original} />
      </div>
    ),
  },
];
