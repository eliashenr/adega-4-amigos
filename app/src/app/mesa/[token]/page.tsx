'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import {
  ShoppingCart, Plus, Minus, Send, Receipt,
  ChefHat, Clock, CheckCircle2, Loader2, X,
  Utensils,
} from 'lucide-react';
import { cn, formatBRL } from '@/lib/utils';
import { STORE } from '@/constants';

interface MesaInfo {
  id: number;
  numero: number;
  nome: string | null;
}

interface SessaoInfo {
  id: number;
  customerName: string;
  status: string;
  total: number;
  openedAt: string;
  items: SessaoItem[];
}

interface SessaoItem {
  id: number;
  productName: string;
  productEmoji: string | null;
  quantity: number;
  unitPrice: number;
  notes: string | null;
  status: string;
  createdAt: string;
}

interface Category {
  id: number;
  name: string;
  slug: string;
  emoji: string | null;
}

interface Product {
  id: number;
  name: string;
  emoji: string | null;
  price: number;
  originalPrice: number | null;
  categoryId: number;
  categoryName: string;
}

interface CartItemLocal {
  productId: number;
  name: string;
  emoji: string | null;
  price: number;
  quantity: number;
  notes: string;
}

const ITEM_STATUS_MAP: Record<string, { label: string; icon: typeof Clock; color: string }> = {
  PENDING: { label: 'Pendente', icon: Clock, color: 'text-yellow-400 bg-yellow-500/15' },
  PREPARING: { label: 'Preparando', icon: ChefHat, color: 'text-blue-400 bg-blue-500/15' },
  READY: { label: 'Pronto', icon: CheckCircle2, color: 'text-green-400 bg-green-500/15' },
  DELIVERED: { label: 'Entregue', icon: CheckCircle2, color: 'text-gray-400 bg-gray-500/15' },
};

export default function MesaPage() {
  const { token } = useParams<{ token: string }>();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mesa, setMesa] = useState<MesaInfo | null>(null);
  const [sessao, setSessao] = useState<SessaoInfo | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  // UI state
  const [customerName, setCustomerName] = useState('');
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItemLocal[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [openingSession, setOpeningSession] = useState(false);
  const [notesModal, setNotesModal] = useState<number | null>(null);
  const [tempNotes, setTempNotes] = useState('');

  const fetchMesa = useCallback(async () => {
    try {
      const res = await fetch(`/api/mesa/${token}`);
      if (!res.ok) {
        setError('Mesa nao encontrada');
        return;
      }
      const data = await res.json();
      setMesa(data.mesa);
      setSessao(data.sessao);
      setCategories(data.categories);
      setProducts(data.products);
      if (data.categories.length > 0 && !activeCategory) {
        setActiveCategory(data.categories[0].id);
      }
    } catch {
      setError('Erro ao carregar mesa');
    } finally {
      setLoading(false);
    }
  }, [token, activeCategory]);

  useEffect(() => {
    fetchMesa();
  }, [fetchMesa]);

  // Poll for item status updates every 15s when session is open
  useEffect(() => {
    if (!sessao || sessao.status !== 'OPEN') return;
    const interval = setInterval(fetchMesa, 15000);
    return () => clearInterval(interval);
  }, [sessao, fetchMesa]);

  async function handleOpenSession() {
    if (!customerName.trim() || customerName.trim().length < 2) return;
    setOpeningSession(true);
    try {
      const res = await fetch(`/api/mesa/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'open', customerName: customerName.trim() }),
      });
      if (res.ok) {
        await fetchMesa();
      }
    } catch {
      // ignore
    }
    setOpeningSession(false);
  }

  function addToCart(product: Product) {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          emoji: product.emoji,
          price: product.price,
          quantity: 1,
          notes: '',
        },
      ];
    });
  }

  function updateCartQty(productId: number, delta: number) {
    setCart((prev) =>
      prev
        .map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  }

  function setCartItemNotes(productId: number, notes: string) {
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, notes } : i))
    );
  }

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  async function handleSendOrder() {
    if (!sessao || cart.length === 0 || sending) return;
    setSending(true);
    try {
      const res = await fetch(`/api/mesa/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'addItems',
          sessaoId: sessao.id,
          items: cart.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            notes: i.notes || undefined,
          })),
        }),
      });
      if (res.ok) {
        setCart([]);
        setCartOpen(false);
        await fetchMesa();
      }
    } catch {
      // ignore
    }
    setSending(false);
  }

  async function handleRequestBill() {
    if (!sessao) return;
    try {
      await fetch(`/api/mesa/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'requestBill', sessaoId: sessao.id }),
      });
      await fetchMesa();
    } catch {
      // ignore
    }
  }

  const filteredProducts = activeCategory
    ? products.filter((p) => p.categoryId === activeCategory)
    : products;

  // --- LOADING ---
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-10 w-10 mx-auto animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent" />
          <p className="text-sm text-[var(--color-text-muted)]">Carregando mesa...</p>
        </div>
      </div>
    );
  }

  // --- ERROR ---
  if (error || !mesa) {
    return (
      <div className="flex h-screen items-center justify-center p-6">
        <div className="text-center space-y-4">
          <div className="text-5xl">😕</div>
          <h1 className="text-xl font-bold text-[var(--color-text)]">Mesa nao encontrada</h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            Este QR Code pode estar desativado ou invalido.
          </p>
        </div>
      </div>
    );
  }

  // --- WELCOME (no session) ---
  if (!sessao) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-8 text-center">
          {/* Logo */}
          <div className="space-y-2">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-dark)]">
              <span className="text-2xl font-black text-black">4A</span>
            </div>
            <h1 className="text-2xl font-bold text-[var(--color-text)]">{STORE.name}</h1>
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary)]/10 px-4 py-1.5">
              <Utensils size={14} className="text-[var(--color-primary)]" />
              <span className="text-sm font-semibold text-[var(--color-primary)]">
                Mesa {mesa.numero}
              </span>
            </div>
          </div>

          {/* Name input */}
          <div className="space-y-4">
            <p className="text-sm text-[var(--color-text-muted)]">
              Digite seu nome para comecar a pedir
            </p>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleOpenSession()}
              placeholder="Seu nome"
              autoFocus
              className={cn(
                'w-full rounded-2xl px-5 py-4 text-center text-lg font-medium',
                'bg-[var(--color-surface)] text-[var(--color-text)]',
                'border border-white/10 outline-none',
                'focus:border-[var(--color-primary)]/40 focus:ring-2 focus:ring-[var(--color-primary)]/20',
                'placeholder:text-[var(--color-text-muted)]'
              )}
            />
            <button
              onClick={handleOpenSession}
              disabled={customerName.trim().length < 2 || openingSession}
              className={cn(
                'w-full rounded-2xl py-4 text-base font-bold',
                'bg-[var(--color-primary)] text-black',
                'hover:brightness-110 active:scale-[0.98]',
                'transition-all duration-150',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
            >
              {openingSession ? (
                <Loader2 size={20} className="mx-auto animate-spin" />
              ) : (
                'Ver Cardapio'
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- SESSION CLOSED ---
  if (sessao.status !== 'OPEN') {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-6 text-center">
          <div className="text-5xl">🧾</div>
          <h1 className="text-xl font-bold text-[var(--color-text)]">Conta solicitada!</h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            O garcom vai ate sua mesa. Obrigado pela preferencia!
          </p>
          <div className="rounded-2xl bg-[var(--color-surface)] border border-white/5 p-5">
            <p className="text-sm text-[var(--color-text-muted)]">Total consumido</p>
            <p className="text-3xl font-bold text-[var(--color-primary)] mt-1">
              {formatBRL(sessao.total)}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // --- MAIN: CARDAPIO + CARRINHO ---
  return (
    <div className="pb-24">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-[var(--color-bg)]/90 backdrop-blur-lg border-b border-white/5">
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">Mesa {mesa.numero}</p>
            <p className="text-sm font-bold text-[var(--color-text)]">
              Ola, {sessao.customerName}!
            </p>
          </div>
          <button
            onClick={() => setCartOpen(true)}
            className="relative rounded-xl p-2.5 bg-[var(--color-surface)] border border-white/5"
          >
            <ShoppingCart size={20} className="text-[var(--color-text)]" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-primary)] text-[10px] font-bold text-black">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto px-4 pb-3 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                'flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-all',
                activeCategory === cat.id
                  ? 'bg-[var(--color-primary)] text-black'
                  : 'bg-[var(--color-surface)] text-[var(--color-text-muted)] border border-white/5'
              )}
            >
              {cat.emoji && <span>{cat.emoji}</span>}
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Product grid */}
      <div className="grid grid-cols-1 gap-3 p-4">
        {filteredProducts.map((product) => {
          const inCart = cart.find((i) => i.productId === product.id);
          return (
            <div
              key={product.id}
              className="flex items-center gap-3 rounded-2xl bg-[var(--color-surface)] border border-white/5 p-3"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/5 text-2xl">
                {product.emoji ?? '📦'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[var(--color-text)] truncate">
                  {product.name}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[var(--color-primary)]">
                    {formatBRL(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-xs text-[var(--color-text-muted)] line-through">
                      {formatBRL(product.originalPrice)}
                    </span>
                  )}
                </div>
              </div>
              <div className="shrink-0">
                {inCart ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateCartQty(product.id, -1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-[var(--color-text-muted)]"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-7 text-center text-sm font-bold text-[var(--color-text)]">
                      {inCart.quantity}
                    </span>
                    <button
                      onClick={() => updateCartQty(product.id, 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary)]/20 text-[var(--color-primary)]"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => addToCart(product)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary)] text-black"
                  >
                    <Plus size={18} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Existing order items */}
      {sessao.items.length > 0 && (
        <div className="px-4 mt-6">
          <h3 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
            Seus pedidos
          </h3>
          <div className="space-y-2">
            {sessao.items.map((item) => {
              const st = ITEM_STATUS_MAP[item.status] || ITEM_STATUS_MAP.PENDING;
              const Icon = st.icon;
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-xl bg-[var(--color-surface)] border border-white/5 p-3"
                >
                  <span className="text-lg">{item.productEmoji ?? '📦'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[var(--color-text)] truncate">
                      {item.quantity}x {item.productName}
                    </p>
                    {item.notes && (
                      <p className="text-[10px] text-[var(--color-text-muted)] italic truncate">
                        {item.notes}
                      </p>
                    )}
                  </div>
                  <div className={cn('flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium', st.color)}>
                    <Icon size={12} />
                    {st.label}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Running total + request bill */}
          <div className="mt-4 rounded-2xl bg-[var(--color-surface)] border border-white/5 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-[var(--color-text-muted)]">Total da mesa</span>
              <span className="text-lg font-bold text-[var(--color-primary)]">
                {formatBRL(sessao.total)}
              </span>
            </div>
            <button
              onClick={handleRequestBill}
              className={cn(
                'w-full flex items-center justify-center gap-2 rounded-xl py-3',
                'bg-[var(--color-surface-2)] border border-white/10',
                'text-sm font-semibold text-[var(--color-text)]',
                'hover:border-[var(--color-primary)]/30 transition-colors'
              )}
            >
              <Receipt size={16} />
              Pedir a conta
            </button>
          </div>
        </div>
      )}

      {/* Floating cart button */}
      {cartCount > 0 && !cartOpen && (
        <div className="fixed bottom-0 left-0 right-0 z-40 p-4 bg-gradient-to-t from-[var(--color-bg)] via-[var(--color-bg)]/95 to-transparent pt-10">
          <button
            onClick={() => setCartOpen(true)}
            className={cn(
              'w-full flex items-center justify-between rounded-2xl py-4 px-5',
              'bg-[var(--color-primary)] text-black font-bold',
              'active:scale-[0.98] transition-transform'
            )}
          >
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-black/20 text-xs font-bold">
                {cartCount}
              </div>
              <span>Ver pedido</span>
            </div>
            <span>{formatBRL(cartTotal)}</span>
          </button>
        </div>
      )}

      {/* Cart drawer */}
      {cartOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={() => setCartOpen(false)}
          />
          <div className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-[var(--color-bg)] border-t border-white/10">
            <div className="sticky top-0 bg-[var(--color-bg)] px-5 py-4 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[var(--color-text)]">Seu pedido</h3>
              <button onClick={() => setCartOpen(false)} className="text-[var(--color-text-muted)]">
                <X size={20} />
              </button>
            </div>

            <div className="p-5 space-y-3">
              {cart.map((item) => (
                <div key={item.productId} className="flex items-center gap-3 rounded-xl bg-[var(--color-surface)] p-3">
                  <span className="text-xl">{item.emoji ?? '📦'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[var(--color-text)] truncate">{item.name}</p>
                    <p className="text-xs text-[var(--color-primary)]">{formatBRL(item.price)}</p>
                    {item.notes && (
                      <p className="text-[10px] text-[var(--color-text-muted)] italic mt-0.5">{item.notes}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateCartQty(item.productId, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQty(item.productId, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <button
                      onClick={() => {
                        setNotesModal(item.productId);
                        setTempNotes(item.notes);
                      }}
                      className="text-[10px] text-[var(--color-primary)] hover:underline"
                    >
                      {item.notes ? 'Editar obs.' : '+ Observacao'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="sticky bottom-0 bg-[var(--color-bg)] border-t border-white/5 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--color-text-muted)]">Total deste pedido</span>
                <span className="text-lg font-bold text-[var(--color-primary)]">{formatBRL(cartTotal)}</span>
              </div>
              <button
                onClick={handleSendOrder}
                disabled={sending}
                className={cn(
                  'w-full flex items-center justify-center gap-2 rounded-2xl py-4',
                  'bg-[var(--color-primary)] text-black font-bold text-base',
                  'hover:brightness-110 active:scale-[0.98]',
                  'transition-all duration-150',
                  sending && 'opacity-70 cursor-not-allowed'
                )}
              >
                {sending ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Send size={18} />
                )}
                {sending ? 'Enviando...' : 'Enviar pedido'}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Notes modal */}
      {notesModal !== null && (
        <>
          <div
            className="fixed inset-0 z-[60] bg-black/60"
            onClick={() => setNotesModal(null)}
          />
          <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[60] rounded-2xl bg-[var(--color-surface)] border border-white/10 p-5 space-y-4">
            <h4 className="text-sm font-bold text-[var(--color-text)]">Observacao</h4>
            <textarea
              value={tempNotes}
              onChange={(e) => setTempNotes(e.target.value)}
              placeholder="Ex: sem gelo, bem gelada, com limao..."
              rows={3}
              className={cn(
                'w-full rounded-xl px-4 py-3 text-sm',
                'bg-[var(--color-bg)] text-[var(--color-text)]',
                'border border-white/10 outline-none resize-none',
                'focus:border-[var(--color-primary)]/40',
                'placeholder:text-[var(--color-text-muted)]'
              )}
            />
            <div className="flex gap-2">
              <button
                onClick={() => setNotesModal(null)}
                className="flex-1 rounded-xl py-2.5 text-sm bg-white/5 text-[var(--color-text-muted)]"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  setCartItemNotes(notesModal, tempNotes);
                  setNotesModal(null);
                }}
                className="flex-1 rounded-xl py-2.5 text-sm bg-[var(--color-primary)] text-black font-semibold"
              >
                Salvar
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
