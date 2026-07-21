import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// GET /api/admin/mesas — List all tables
export async function GET() {
  try {
    await requireAdmin();

    const mesas = await prisma.mesa.findMany({
      orderBy: { numero: 'asc' },
      include: {
        sessoes: {
          where: { status: 'OPEN' },
          take: 1,
          include: {
            _count: { select: { items: true } },
            items: {
              where: { status: { in: ['PENDING', 'PREPARING'] } },
              select: { status: true },
            },
          },
        },
      },
    });

    return NextResponse.json(
      mesas.map((m) => {
        const sessao = m.sessoes[0];
        return {
          id: m.id,
          numero: m.numero,
          token: m.token,
          nome: m.nome,
          active: m.active,
          sessao: sessao
            ? {
                id: sessao.id,
                customerName: sessao.customerName,
                status: sessao.status,
                total: Number(sessao.total),
                itemCount: sessao._count.items,
                pendingItems: sessao.items.filter((i) => i.status === 'PENDING').length,
                preparingItems: sessao.items.filter((i) => i.status === 'PREPARING').length,
                openedAt: sessao.openedAt.toISOString(),
              }
            : null,
        };
      })
    );
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }
    console.error('List mesas error:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

// POST /api/admin/mesas — Create table
export async function POST(req: NextRequest) {
  try {
    await requireAdmin();

    const body = await req.json();
    const { numero, nome } = body;

    if (!numero || numero < 1) {
      return NextResponse.json({ error: 'Numero da mesa obrigatorio' }, { status: 400 });
    }

    const existing = await prisma.mesa.findUnique({ where: { numero } });
    if (existing) {
      return NextResponse.json({ error: `Mesa ${numero} ja existe` }, { status: 409 });
    }

    const mesa = await prisma.mesa.create({
      data: {
        numero,
        nome: nome?.trim() || null,
      },
    });

    return NextResponse.json({
      id: mesa.id,
      numero: mesa.numero,
      token: mesa.token,
      nome: mesa.nome,
      active: mesa.active,
    }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }
    console.error('Create mesa error:', error);
    return NextResponse.json({ error: 'Erro ao criar mesa' }, { status: 500 });
  }
}
