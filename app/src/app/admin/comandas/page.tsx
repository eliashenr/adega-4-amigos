'use client';

import { useState, useEffect } from 'react';
import {
  ChefHat, Clock, CheckCircle2, Package,
  CreditCard, RefreshCw,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { cn, formatBRL } from '@/lib/utils';

interface ComandaItemData {
  id: number;
  productName: string;
  productEmoji: string | null;
  quantity: number;
  unitPrice: number;
  notes: string | null;
  status: string;
  createdAt: string;
}

interface ComandaData {
  id: number;
  mesaNumero: number;
  mesaNome: string | null;
  customerName: string;
  status: string;
  total: number;
  openedAt: string;
  closedAt: string | null;
  items: ComandaItemData[];
}

const ITEM_STATUS_FLOW: Record<string, string> = {
  PENDING: 'PREPARING',
  PREPARING: 'READY',
  READY: 'DELIVERED',
};

const ITEM_STATUS_MAP: Record<string, { label: string; icon: typeof Clock; color: string; btnColor: string }> = {
  PENDING: {
    label: 'Pendente',
    icon: Clock,
    color: 'text-yellow-400 bg-yellow-500/15',
    btnColor: 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30',
  },
  PREPARING: {
    label: 'Preparando',
    icon: ChefHat,
    color: 'text-blue-400 bg-blue-500/15',
    btnColor: 'bg-green-500/20 text-green-400 hover:bg-green-500/30',
  },
  READY: {
    label: 'Pronto',
    icon: CheckCircle2,
    color: 'text-green-400 bg-green-500/15',
    btnColor: 'bg-gray-500/20 text-gray-400 hover:bg-gray-500/30',
  },
  DELIVERED: {
    label: 'Entregue',
    icon: Package,
    color: 'text-gray-400 bg-gray-500/15',
    btnColor: '',
  },
};

const NEXT_STATUS_LABEL: Record<string, string> = {
  PENDING: 'Preparar',
  PREPARING: 'Pronto',
  READY: 'Entregar',
};

function ComandasContent() {
  const [comandas, setComandas] = useState<ComandaData[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'OPEN' | 'CLOSED'>('all');

  async function fetchComandas() {
    try {
      const params = filter === 'all' ? '' : `?status=${filter}`;
      const res = await fetch(`/api/admin/comandas${params}`);
      if (res.ok) setComandas(await res.json());
    } catch {
      // ignore
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchComandas();
    const interval = setInterval(fetchComandas, 5000);
    return () => clearInterval(interval);
  }, [filter]);

  async function handleUpdateItemStatus(itemId: number, currentStatus: string) {
    const nextStatus = ITEM_STATUS_FLOW[currentStatus];
    if (!nextStatus) return;

    await fetch('/api/admin/comandas', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'updateItemStatus', itemId, status: nextStatus }),
    });
    await fetchComandas();
  }

  async function handleMarkPaid(sessaoId: number) {
    if (!confirm('Marcar comanda como paga?')) return;
    await fetch('/api/admin/comandas', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'markPaid', sessaoId }),
    });
    await fetchComandas();
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent" />
      </div>
    );
  }

  const pendingItemsTotal = comandas
    .filter((c) => c.status === 'OPEN')
    .reduce((sum, c) => sum + c.items.filter((i) => i.status === 'PENDING').length, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">Comandas</h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {comandas.length} comanda(s)
            {pendingItemsTotal > 0 && (
              <span className="text-yellow-400"> · {pendingItemsTotal} item(ns) pendente(s)</span>
            )}
          </p>
        </div>
        <button
          onClick={() => { setLoading(true); fetchComandas(); }}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm bg-white/5 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
        >
          <RefreshCw size={14} />
          Atualizar
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {([
          ['all', 'Todas'],
          ['OPEN', 'Abertas'],
          ['CLOSED', 'Conta pedida'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => { setFilter(key); setLoading(true); }}
            className={cn(
              'rounded-full px-4 py-2 text-sm font-medium transition-all',
              filter === key
                ? 'bg-[var(--color-primary)] text-black'
                : 'bg-[var(--color-surface)] text-[var(--color-text-muted)] border border-white/5'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Comandas list */}
      {comandas.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <ChefHat size={40} className="text-[var(--color-text-muted)]" />
          <p className="text-sm text-[var(--color-text-muted)]">Nenhuma comanda ativa</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comandas.map((comanda) => {
            const isClosedRequest = comanda.status === 'CLOSED';
            return (
              <div
                key={comanda.id}
                className={cn(
                  'rounded-2xl border p-5 space-y-4',
                  isClosedRequest
                    ? 'bg-orange-500/5 border-orange-500/20'
                    : 'bg-[var(--color-surface)] border-white/5'
                )}
              >
                {/* Comanda header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)]/15 text-sm font-black text-[var(--color-primary)]">
                      {comanda.mesaNumero}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[var(--color-text)]">
                        Mesa {comanda.mesaNumero} — {comanda.customerName}
                      </p>
                      <p className="text-[10px] text-[var(--color-text-muted)]">
                        Aberta as {new Date(comanda.openedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-[var(--color-primary)]">
                      {formatBRL(comanda.total)}
                    </p>
                    {isClosedRequest && (
                      <span className="text-[10px] font-medium text-orange-400 bg-orange-500/15 rounded-full px-2 py-0.5">
                        CONTA PEDIDA
                      </span>
                    )}
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-2">
                  {comanda.items.map((item) => {
                    const st = ITEM_STATUS_MAP[item.status] || ITEM_STATUS_MAP.PENDING;
                    const Icon = st.icon;
                    const nextLabel = NEXT_STATUS_LABEL[item.status];

                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-xl bg-[var(--color-bg)]/50 p-3"
                      >
                        <span className="text-lg shrink-0">{item.productEmoji ?? '📦'}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-[var(--color-text)]">
                            <span className="font-medium">{item.quantity}x</span> {item.productName}
                          </p>
                          {item.notes && (
                            <p className="text-[10px] text-[var(--color-text-muted)] italic">
                              📝 {item.notes}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <div className={cn('flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium', st.color)}>
                            <Icon size={12} />
                            {st.label}
                          </div>
                          {nextLabel && (
                            <button
                              onClick={() => handleUpdateItemStatus(item.id, item.status)}
                              className={cn('rounded-lg px-3 py-1.5 text-xs font-medium transition-colors', st.btnColor)}
                            >
                              {nextLabel}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Mark as paid */}
                {isClosedRequest && (
                  <button
                    onClick={() => handleMarkPaid(comanda.id)}
                    className={cn(
                      'w-full flex items-center justify-center gap-2 rounded-xl py-3',
                      'bg-green-500/20 text-green-400 font-semibold text-sm',
                      'hover:bg-green-500/30 transition-colors'
                    )}
                  >
                    <CreditCard size={16} />
                    Marcar como paga
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ComandasPage() {
  return (
    <AdminShell>
      <ComandasContent />
    </AdminShell>
  );
}
