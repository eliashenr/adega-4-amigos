import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderId = parseInt(id);
    if (isNaN(orderId)) {
      return NextResponse.json({ error: 'ID invalido' }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: { select: { name: true, emoji: true } },
          },
        },
        address: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Pedido nao encontrado' }, { status: 404 });
    }

    return NextResponse.json({
      id: order.id,
      status: order.status,
      subtotal: Number(order.subtotal),
      deliveryFee: Number(order.deliveryFee),
      total: Number(order.total),
      notes: order.notes,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
      address: order.address
        ? {
            street: order.address.street,
            number: order.address.number,
            complement: order.address.complement,
            neighborhood: order.address.neighborhood,
            city: order.address.city,
          }
        : null,
      items: order.items.map((i) => ({
        productName: i.product.name,
        productEmoji: i.product.emoji,
        quantity: i.quantity,
        unitPrice: Number(i.unitPrice),
        subtotal: Number(i.subtotal),
      })),
    });
  } catch (error) {
    console.error('Track order error:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
