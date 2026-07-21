import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// GET /api/admin/comandas — List active sessions (for kitchen/waiter view)
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();

    const status = req.nextUrl.searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (status) {
      where.status = status;
    } else {
      where.status = { in: ['OPEN', 'CLOSED'] };
    }

    const sessoes = await prisma.comandaSessao.findMany({
      where,
      orderBy: { openedAt: 'desc' },
      take: 50,
      include: {
        mesa: { select: { numero: true, nome: true } },
        items: {
          include: { product: { select: { name: true, emoji: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    return NextResponse.json(
      sessoes.map((s) => ({
        id: s.id,
        mesaNumero: s.mesa.numero,
        mesaNome: s.mesa.nome,
        customerName: s.customerName,
        status: s.status,
        total: Number(s.total),
        openedAt: s.openedAt.toISOString(),
        closedAt: s.closedAt?.toISOString() || null,
        items: s.items.map((i) => ({
          id: i.id,
          productName: i.product.name,
          productEmoji: i.product.emoji,
          quantity: i.quantity,
          unitPrice: Number(i.unitPrice),
          notes: i.notes,
          status: i.status,
          createdAt: i.createdAt.toISOString(),
        })),
      }))
    );
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }
    console.error('List comandas error:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

// PUT /api/admin/comandas — Update item status or close session
export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();

    const body = await req.json();

    // Update item status
    if (body.action === 'updateItemStatus') {
      const { itemId, status } = body;

      const validStatuses = ['PENDING', 'PREPARING', 'READY', 'DELIVERED'];
      if (!validStatuses.includes(status)) {
        return NextResponse.json({ error: 'Status invalido' }, { status: 400 });
      }

      await prisma.comandaItem.update({
        where: { id: itemId },
        data: { status },
      });

      return NextResponse.json({ ok: true });
    }

    // Mark session as paid
    if (body.action === 'markPaid') {
      const { sessaoId } = body;

      await prisma.comandaSessao.update({
        where: { id: sessaoId },
        data: { status: 'PAID', closedAt: new Date() },
      });

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Acao invalida' }, { status: 400 });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }
    console.error('Update comanda error:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
