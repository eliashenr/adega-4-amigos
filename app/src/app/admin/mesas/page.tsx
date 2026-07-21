'use client';

import { useState, useEffect } from 'react';
import {
  Plus, QrCode, Trash2, Power, PowerOff,
  Users, Clock, Loader2, Copy, Check,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { cn, formatBRL } from '@/lib/utils';

interface MesaData {
  id: number;
  numero: number;
  token: string;
  nome: string | null;
  active: boolean;
  sessao: {
    id: number;
    customerName: string;
    status: string;
    total: number;
    itemCount: number;
    pendingItems: number;
    preparingItems: number;
    openedAt: string;
  } | null;
}

function MesasContent() {
  const [mesas, setMesas] = useState<MesaData[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newNumero, setNewNumero] = useState('');
  const [newNome, setNewNome] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function fetchMesas() {
    try {
      const res = await fetch('/api/admin/mesas');
      if (res.ok) setMesas(await res.json());
    } catch {
      // ignore
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchMesas();
    const interval = setInterval(fetchMesas, 10000);
    return () => clearInterval(interval);
  }, []);

  async function handleCreate() {
    const num = parseInt(newNumero);
    if (!num || num < 1) {
      setError('Numero invalido');
      return;
    }
    setCreating(true);
    setError('');
    try {
      const res = await fetch('/api/admin/mesas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ numero: num, nome: newNome.trim() || null }),
      });
      if (res.ok) {
        setNewNumero('');
        setNewNome('');
        setShowCreate(false);
        await fetchMesas();
      } else {
        const data = await res.json();
        setError(data.error || 'Erro ao criar');
      }
    } catch {
      setError('Erro de rede');
    }
    setCreating(false);
  }

  async function handleToggleActive(mesa: MesaData) {
    await fetch(`/api/admin/mesas/${mesa.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !mesa.active }),
    });
    await fetchMesas();
  }

  async function handleDelete(mesa: MesaData) {
    if (!confirm(`Excluir Mesa ${mesa.numero}?`)) return;
    const res = await fetch(`/api/admin/mesas/${mesa.id}`, { method: 'DELETE' });
    if (res.ok) {
      await fetchMesas();
    } else {
      const data = await res.json();
      alert(data.error || 'Erro ao excluir');
    }
  }

  function getQrUrl(token: string) {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    return `${baseUrl}/mesa/${token}`;
  }

  function handleCopyLink(token: string) {
    navigator.clipboard.writeText(getQrUrl(token));
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  }

  function handlePrintQr(mesa: MesaData) {
    const url = getQrUrl(mesa.token);
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(url)}`;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head><title>QR Code - Mesa ${mesa.numero}</title>
      <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 40px; }
        h1 { font-size: 48px; margin-bottom: 10px; }
        h2 { font-size: 24px; color: #666; margin-bottom: 30px; }
        img { display: block; margin: 0 auto 20px; }
        .url { font-size: 12px; color: #999; word-break: break-all; }
        @media print { .no-print { display: none; } }
      </style></head>
      <body>
        <h1>Mesa ${mesa.numero}</h1>
        <h2>Adega 4 Amigos</h2>
        <img src="${qrApiUrl}" width="300" height="300" alt="QR Code" />
        <p>Escaneie para fazer seu pedido</p>
        <p class="url">${url}</p>
        <button class="no-print" onclick="window.print()" style="margin-top:20px;padding:10px 30px;font-size:16px;cursor:pointer;">
          Imprimir
        </button>
      </body></html>
    `);
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent" />
      </div>
    );
  }

  const activeMesas = mesas.filter((m) => m.active);
  const inactiveMesas = mesas.filter((m) => !m.active);
  const occupiedCount = mesas.filter((m) => m.sessao).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">Mesas</h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {activeMesas.length} mesa(s) ativa(s) · {occupiedCount} ocupada(s)
          </p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className={cn(
            'flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold',
            'bg-[var(--color-primary)] text-black',
            'hover:brightness-110 transition-all'
          )}
        >
          <Plus size={16} />
          Nova Mesa
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <div className="rounded-2xl bg-[var(--color-surface)] border border-white/5 p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--color-text-muted)] mb-1 block">Numero *</label>
              <input
                type="number"
                value={newNumero}
                onChange={(e) => setNewNumero(e.target.value)}
                placeholder="Ex: 1"
                min={1}
                className={cn(
                  'w-full rounded-xl px-4 py-2.5 text-sm',
                  'bg-[var(--color-bg)] text-[var(--color-text)]',
                  'border border-white/10 outline-none',
                  'focus:border-[var(--color-primary)]/40'
                )}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--color-text-muted)] mb-1 block">Nome (opcional)</label>
              <input
                type="text"
                value={newNome}
                onChange={(e) => setNewNome(e.target.value)}
                placeholder="Ex: Varanda"
                className={cn(
                  'w-full rounded-xl px-4 py-2.5 text-sm',
                  'bg-[var(--color-bg)] text-[var(--color-text)]',
                  'border border-white/10 outline-none',
                  'focus:border-[var(--color-primary)]/40'
                )}
              />
            </div>
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <div className="flex gap-2">
            <button
              onClick={() => { setShowCreate(false); setError(''); }}
              className="rounded-xl px-4 py-2 text-sm bg-white/5 text-[var(--color-text-muted)]"
            >
              Cancelar
            </button>
            <button
              onClick={handleCreate}
              disabled={creating}
              className="rounded-xl px-4 py-2 text-sm bg-[var(--color-primary)] text-black font-semibold disabled:opacity-50"
            >
              {creating ? <Loader2 size={14} className="animate-spin" /> : 'Criar Mesa'}
            </button>
          </div>
        </div>
      )}

      {/* Mesa grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {activeMesas.map((mesa) => (
          <div
            key={mesa.id}
            className={cn(
              'rounded-2xl border p-5 space-y-4 transition-all',
              mesa.sessao
                ? 'bg-[var(--color-primary)]/5 border-[var(--color-primary)]/20'
                : 'bg-[var(--color-surface)] border-white/5'
            )}
          >
            {/* Mesa header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={cn(
                  'flex h-12 w-12 items-center justify-center rounded-xl text-lg font-black',
                  mesa.sessao
                    ? 'bg-[var(--color-primary)]/20 text-[var(--color-primary)]'
                    : 'bg-white/5 text-[var(--color-text-muted)]'
                )}>
                  {mesa.numero}
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--color-text)]">
                    Mesa {mesa.numero}
                  </p>
                  {mesa.nome && (
                    <p className="text-[10px] text-[var(--color-text-muted)]">{mesa.nome}</p>
                  )}
                </div>
              </div>
              <div className={cn(
                'rounded-full px-2.5 py-1 text-[10px] font-medium',
                mesa.sessao
                  ? 'bg-green-500/15 text-green-400'
                  : 'bg-gray-500/15 text-gray-400'
              )}>
                {mesa.sessao ? 'Ocupada' : 'Livre'}
              </div>
            </div>

            {/* Session info */}
            {mesa.sessao && (
              <div className="space-y-2 pl-1">
                <div className="flex items-center gap-2 text-sm">
                  <Users size={14} className="text-[var(--color-text-muted)]" />
                  <span className="text-[var(--color-text)]">{mesa.sessao.customerName}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock size={14} className="text-[var(--color-text-muted)]" />
                  <span className="text-[var(--color-text-muted)]">
                    {new Date(mesa.sessao.openedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="text-[var(--color-text-muted)]">·</span>
                  <span className="text-[var(--color-text)]">{mesa.sessao.itemCount} itens</span>
                </div>
                {(mesa.sessao.pendingItems > 0 || mesa.sessao.preparingItems > 0) && (
                  <div className="flex gap-2">
                    {mesa.sessao.pendingItems > 0 && (
                      <span className="rounded-full bg-yellow-500/15 px-2 py-0.5 text-[10px] text-yellow-400">
                        {mesa.sessao.pendingItems} pendente(s)
                      </span>
                    )}
                    {mesa.sessao.preparingItems > 0 && (
                      <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] text-blue-400">
                        {mesa.sessao.preparingItems} preparando
                      </span>
                    )}
                  </div>
                )}
                <p className="text-base font-bold text-[var(--color-primary)]">
                  {formatBRL(mesa.sessao.total)}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2 pt-1 border-t border-white/5">
              <button
                onClick={() => handlePrintQr(mesa)}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs bg-white/5 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                title="Imprimir QR Code"
              >
                <QrCode size={14} />
                QR Code
              </button>
              <button
                onClick={() => handleCopyLink(mesa.token)}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs bg-white/5 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                title="Copiar link"
              >
                {copiedToken === mesa.token ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                {copiedToken === mesa.token ? 'Copiado!' : 'Link'}
              </button>
              <div className="ml-auto flex items-center gap-1">
                <button
                  onClick={() => handleToggleActive(mesa)}
                  className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-white/5 transition-colors"
                  title={mesa.active ? 'Desativar' : 'Ativar'}
                >
                  {mesa.active ? <PowerOff size={14} /> : <Power size={14} />}
                </button>
                <button
                  onClick={() => handleDelete(mesa)}
                  className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:text-red-400 hover:bg-white/5 transition-colors"
                  title="Excluir"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Inactive tables */}
      {inactiveMesas.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
            Mesas inativas
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {inactiveMesas.map((mesa) => (
              <div key={mesa.id} className="rounded-xl bg-[var(--color-surface)] border border-white/5 p-4 opacity-60 flex items-center justify-between">
                <span className="text-sm text-[var(--color-text-muted)]">Mesa {mesa.numero}</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => handleToggleActive(mesa)} className="rounded-lg p-1.5 hover:bg-white/5">
                    <Power size={14} className="text-green-400" />
                  </button>
                  <button onClick={() => handleDelete(mesa)} className="rounded-lg p-1.5 hover:bg-white/5">
                    <Trash2 size={14} className="text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function MesasPage() {
  return (
    <AdminShell>
      <MesasContent />
    </AdminShell>
  );
}
