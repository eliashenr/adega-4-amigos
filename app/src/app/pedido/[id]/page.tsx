'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
  Clock, CheckCircle2, ChefHat, Truck, Package,
  XCircle, ArrowLeft, RefreshCw, MapPin, MessageCircle,
} from 'lucide-react';
import { formatBRL, cn } from '@/lib/utils';
import { STORE } from '@/constants';

interface OrderItem {
  productName: string;
  productEmoji: string | null;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

interface OrderData {
  id: number;
  status: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  address: {
    street: string;
    number: string;
    complement: string | null;
    neighborhood: string;
    city: string;
  } | null;
  items: OrderItem[];
}

const STEPS = [
  { key: 'PENDING', label: 'Recebido', icon: Clock, description: 'Pedido recebido pela adega' },
  { key: 'CONFIRMED', label: 'Confirmado', icon: CheckCircle2, description: 'Pedido confirmado e aceito' },
  { key: 'PREPARING', label: 'Preparando', icon: ChefHat, description: 'Seus itens estao sendo separados' },
  { key: 'DELIVERING', label: 'A caminho', icon: Truck, description: 'Entregador saiu com seu pedido' },
  { key: 'DELIVERED', label: 'Entregue', icon: Package, description: 'Pedido entregue com sucesso!' },
];

function getStepIndex(status: string): number {
  const idx = STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : -1;
}

function timeSince(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'agora';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}min atras`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h atras`;
  return new Date(dateStr).toLocaleDateString('pt-BR');
}

export default function TrackOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchOrder() {
    try {
      const res = await fetch(`/api/pedido/${id}`);
      if (!res.ok) {
        setError(res.status === 404 ? 'Pedido nao encontrado' : 'Erro ao carregar');
        return;
      }
      setOrder(await res.json());
      setError('');
    } catch {
      setError('Erro de conexao');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 10000);
    return () => clearInterval(interval);
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent" />
          <p className="text-sm text-[var(--color-text-muted)]">Carregando pedido...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center px-4">
          <XCircle size={48} className="text-[var(--color-text-muted)]" />
          <p className="text-lg font-medium text-[var(--color-text)]">{error || 'Pedido nao encontrado'}</p>
          <Link
            href="/"
            className="rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-black"
          >
            Voltar ao inicio
          </Link>
        </div>
      </div>
    );
  }

  const isCancelled = order.status === 'CANCELLED';
  const isDelivered = order.status === 'DELIVERED';
  const currentStep = getStepIndex(order.status);

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-white/5 transition-colors"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-[var(--color-text)]">
              Pedido #{order.id}
            </h1>
            <p className="text-xs text-[var(--color-text-muted)]">
              {new Date(order.createdAt).toLocaleDateString('pt-BR', {
                day: '2-digit', month: 'long', year: 'numeric',
              })}{' '}
              as{' '}
              {new Date(order.createdAt).toLocaleTimeString('pt-BR', {
                hour: '2-digit', minute: '2-digit',
              })}
            </p>
          </div>
        </div>
        <button
          onClick={() => { setLoading(true); fetchOrder(); }}
          className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-white/5 transition-colors"
          title="Atualizar"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Status Card */}
      {isCancelled ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/15">
              <XCircle size={24} className="text-red-400" />
            </div>
            <div>
              <p className="text-base font-bold text-red-400">Pedido Cancelado</p>
              <p className="text-xs text-[var(--color-text-muted)]">
                {timeSince(order.updatedAt)}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className={cn(
          'rounded-2xl border p-6 mb-6',
          isDelivered
            ? 'border-green-500/20 bg-green-500/5'
            : 'border-[var(--color-primary)]/20 bg-[var(--color-primary)]/5'
        )}>
          <div className="flex items-center gap-3 mb-6">
            {(() => {
              const step = STEPS[currentStep];
              const Icon = step?.icon || Clock;
              return (
                <>
                  <div className={cn(
                    'flex h-12 w-12 items-center justify-center rounded-full',
                    isDelivered ? 'bg-green-500/15' : 'bg-[var(--color-primary)]/15'
                  )}>
                    <Icon size={24} className={isDelivered ? 'text-green-400' : 'text-[var(--color-primary)]'} />
                  </div>
                  <div>
                    <p className={cn(
                      'text-base font-bold',
                      isDelivered ? 'text-green-400' : 'text-[var(--color-primary)]'
                    )}>
                      {step?.label}
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {step?.description} &middot; {timeSince(order.updatedAt)}
                    </p>
                  </div>
                </>
              );
            })()}
          </div>

          {/* Progress Steps */}
          <div className="flex items-center gap-0">
            {STEPS.map((step, i) => {
              const isDone = i <= currentStep;
              const isCurrent = i === currentStep;
              const Icon = step.icon;

              return (
                <div key={step.key} className="flex items-center flex-1 last:flex-initial">
                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-full transition-all',
                        isDone
                          ? isDelivered
                            ? 'bg-green-500 text-white'
                            : isCurrent
                              ? 'bg-[var(--color-primary)] text-black ring-4 ring-[var(--color-primary)]/20'
                              : 'bg-[var(--color-primary)] text-black'
                          : 'bg-white/5 text-[var(--color-text-muted)]'
                      )}
                    >
                      <Icon size={16} />
                    </div>
                    <span className={cn(
                      'text-[10px] font-medium text-center leading-tight max-w-[60px]',
                      isDone
                        ? isDelivered ? 'text-green-400' : 'text-[var(--color-text)]'
                        : 'text-[var(--color-text-muted)]'
                    )}>
                      {step.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={cn(
                      'flex-1 h-0.5 mx-1 mt-[-18px] rounded-full',
                      i < currentStep
                        ? isDelivered ? 'bg-green-500' : 'bg-[var(--color-primary)]'
                        : 'bg-white/10'
                    )} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Order Items */}
      <div className="rounded-2xl border border-white/5 bg-[var(--color-surface)] overflow-hidden mb-4">
        <div className="px-5 py-3 border-b border-white/5">
          <h2 className="text-sm font-semibold text-[var(--color-text)]">
            Itens do pedido
          </h2>
        </div>
        <div className="divide-y divide-white/5">
          {order.items.map((item, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="text-lg">{item.productEmoji || '📦'}</span>
                <div>
                  <p className="text-sm text-[var(--color-text)]">
                    {item.quantity}x {item.productName}
                  </p>
                  <p className="text-[11px] text-[var(--color-text-muted)]">
                    {formatBRL(item.unitPrice)} cada
                  </p>
                </div>
              </div>
              <span className="text-sm font-medium text-[var(--color-text)]">
                {formatBRL(item.subtotal)}
              </span>
            </div>
          ))}
        </div>
        <div className="border-t border-white/5 px-5 py-3 space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-[var(--color-text-muted)]">Subtotal</span>
            <span className="text-[var(--color-text)]">{formatBRL(order.subtotal)}</span>
          </div>
          {order.deliveryFee > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-[var(--color-text-muted)]">Entrega</span>
              <span className="text-[var(--color-text)]">{formatBRL(order.deliveryFee)}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-bold pt-1 border-t border-white/5">
            <span className="text-[var(--color-text)]">Total</span>
            <span className="text-[var(--color-primary)]">{formatBRL(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Address */}
      {order.address && (
        <div className="rounded-2xl border border-white/5 bg-[var(--color-surface)] p-5 mb-4">
          <div className="flex items-start gap-3">
            <MapPin size={18} className="text-[var(--color-text-muted)] mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-[var(--color-text)]">Endereco de entrega</p>
              <p className="text-xs text-[var(--color-text-muted)] mt-1">
                {order.address.street}, {order.address.number}
                {order.address.complement ? ` - ${order.address.complement}` : ''}
                <br />
                {order.address.neighborhood}, {order.address.city}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Notes */}
      {order.notes && (
        <div className="rounded-2xl border border-white/5 bg-[var(--color-surface)] p-5 mb-4">
          <p className="text-xs text-[var(--color-text-muted)] italic">
            Obs: {order.notes}
          </p>
        </div>
      )}

      {/* WhatsApp Contact */}
      {!isDelivered && !isCancelled && (
        <a
          href={`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(`Ola! Gostaria de saber sobre o pedido #${order.id}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'flex w-full items-center justify-center gap-2 rounded-xl py-3.5 mb-4',
            'bg-[var(--color-whatsapp)] text-white font-semibold text-sm',
            'hover:brightness-110 transition-all'
          )}
        >
          <MessageCircle size={18} />
          Falar com a adega
        </a>
      )}

      {/* Auto-refresh notice */}
      {!isDelivered && !isCancelled && (
        <p className="text-center text-[10px] text-[var(--color-text-muted)]">
          Atualizando automaticamente a cada 10 segundos
        </p>
      )}
    </div>
  );
}
