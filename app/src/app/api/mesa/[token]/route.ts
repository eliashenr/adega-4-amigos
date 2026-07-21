import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// GET /api/mesa/[token] — Get mesa info + cardapio + sessao ativa
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    const mesa = await prisma.mesa.findUnique({
      where: { token },
      include: {
        sessoes: {
          where: { status: 'OPEN' },
          take: 1,
          include: {
            items: {
              include: { product: { select: { name: true, emoji: true } } },
              orderBy: { createdAt: 'desc' },
            },
          },
        },
      },
    });

    if (!mesa || !mesa.active) {
      return NextResponse.json({ error: 'Mesa nao encontrada' }, { status: 404 });
    }

    // Get active categories and products for the menu
    const now = new Date();
    const categories = await prisma.category.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
      select: { id: true, name: true, slug: true, emoji: true, image: true },
    });

    const products = await prisma.product.findMany({
      where: { active: true },
      orderBy: [{ featured: 'desc' }, { name: 'asc' }],
      include: {
        category: { select: { id: true, name: true } },
        promotions: {
          where: { active: true, startsAt: { lte: now }, endsAt: { gte: now } },
          orderBy: { discountPercent: 'desc' },
          take: 1,
        },
      },
    });

    const activeSessao = mesa.sessoes[0] || null;

    return NextResponse.json({
      mesa: {
        id: mesa.id,
        numero: mesa.numero,
        nome: mesa.nome,
      },
      sessao: activeSessao
        ? {
            id: activeSessao.id,
            customerName: activeSessao.customerName,
            status: activeSessao.status,
            total: Number(activeSessao.total),
            openedAt: activeSessao.openedAt.toISOString(),
            items: activeSessao.items.map((i) => ({
              id: i.id,
              productName: i.product.name,
              productEmoji: i.product.emoji,
              quantity: i.quantity,
              unitPrice: Number(i.unitPrice),
              notes: i.notes,
              status: i.status,
              createdAt: i.createdAt.toISOString(),
            })),
          }
        : null,
      categories: categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        emoji: c.emoji,
        image: c.image,
      })),
      products: products.map((p) => {
        const promo = p.promotions[0];
        const basePrice = Number(p.price);
        const promoPrice = promo
          ? Math.round(basePrice * (1 - Number(promo.discountPercent) / 100) * 100) / 100
          : null;
        return {
          id: p.id,
          name: p.name,
          emoji: p.emoji,
          price: promoPrice ?? basePrice,
          originalPrice: promoPrice ? basePrice : null,
          categoryId: p.categoryId,
          categoryName: p.category.name,
        };
      }),
    });
  } catch (error) {
    console.error('Mesa GET error:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

// POST /api/mesa/[token] — Open session or add items
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const body = await req.json();

    const mesa = await prisma.mesa.findUnique({ where: { token } });
    if (!mesa || !mesa.active) {
      return NextResponse.json({ error: 'Mesa nao encontrada' }, { status: 404 });
    }

    // Action: open session
    if (body.action === 'open') {
      const { customerName } = body;
      if (!customerName || customerName.trim().length < 2) {
        return NextResponse.json({ error: 'Nome obrigatorio (min 2 caracteres)' }, { status: 400 });
      }

      // Check if there's already an open session
      const existing = await prisma.comandaSessao.findFirst({
        where: { mesaId: mesa.id, status: 'OPEN' },
      });

      if (existing) {
        return NextResponse.json({
          sessaoId: existing.id,
          message: 'Sessao ja aberta',
        });
      }

      const sessao = await prisma.comandaSessao.create({
        data: {
          mesaId: mesa.id,
          customerName: customerName.trim(),
        },
      });

      return NextResponse.json({ sessaoId: sessao.id }, { status: 201 });
    }

    // Action: add items
    if (body.action === 'addItems') {
      const { sessaoId, items } = body as {
        sessaoId: number;
        items: { productId: number; quantity: number; notes?: string }[];
      };

      if (!sessaoId || !items || !Array.isArray(items) || items.length === 0) {
        return NextResponse.json({ error: 'sessaoId e items obrigatorios' }, { status: 400 });
      }

      // Validate session belongs to this mesa and is open
      const sessao = await prisma.comandaSessao.findFirst({
        where: { id: sessaoId, mesaId: mesa.id, status: 'OPEN' },
      });

      if (!sessao) {
        return NextResponse.json({ error: 'Sessao nao encontrada ou fechada' }, { status: 404 });
      }

      // Validate products and get server prices
      const productIds = items.map((i) => i.productId);
      const products = await prisma.product.findMany({
        where: { id: { in: productIds }, active: true },
        select: { id: true, price: true },
      });

      const priceMap = new Map(products.map((p) => [p.id, Number(p.price)]));

      const validItems = items
        .filter((i) => priceMap.has(i.productId) && i.quantity > 0)
        .map((i) => ({
          sessaoId,
          productId: i.productId,
          quantity: i.quantity,
          unitPrice: priceMap.get(i.productId)!,
          notes: i.notes?.trim() || null,
        }));

      if (validItems.length === 0) {
        return NextResponse.json({ error: 'Nenhum produto valido' }, { status: 400 });
      }

      // Create items
      await prisma.comandaItem.createMany({ data: validItems });

      // Recalculate total
      const allItems = await prisma.comandaItem.findMany({
        where: { sessaoId },
        select: { quantity: true, unitPrice: true },
      });

      const newTotal = allItems.reduce(
        (sum, i) => sum + i.quantity * Number(i.unitPrice),
        0
      );

      await prisma.comandaSessao.update({
        where: { id: sessaoId },
        data: { total: newTotal },
      });

      return NextResponse.json({ ok: true, total: newTotal });
    }

    // Action: request bill
    if (body.action === 'requestBill') {
      const { sessaoId } = body;

      const sessao = await prisma.comandaSessao.findFirst({
        where: { id: sessaoId, mesaId: mesa.id, status: 'OPEN' },
      });

      if (!sessao) {
        return NextResponse.json({ error: 'Sessao nao encontrada' }, { status: 404 });
      }

      await prisma.comandaSessao.update({
        where: { id: sessaoId },
        data: { status: 'CLOSED', closedAt: new Date() },
      });

      return NextResponse.json({ ok: true, message: 'Conta solicitada' });
    }

    return NextResponse.json({ error: 'Acao invalida' }, { status: 400 });
  } catch (error) {
    console.error('Mesa POST error:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
