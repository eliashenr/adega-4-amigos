import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';

// PUT /api/admin/mesas/[id] — Update table
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await req.json();

    const mesa = await prisma.mesa.update({
      where: { id: parseInt(id) },
      data: {
        nome: body.nome !== undefined ? (body.nome?.trim() || null) : undefined,
        active: body.active !== undefined ? body.active : undefined,
      },
    });

    return NextResponse.json({
      id: mesa.id,
      numero: mesa.numero,
      token: mesa.token,
      nome: mesa.nome,
      active: mesa.active,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Erro ao atualizar mesa' }, { status: 500 });
  }
}

// DELETE /api/admin/mesas/[id] — Delete table
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;

    // Check for open sessions
    const openSessions = await prisma.comandaSessao.count({
      where: { mesaId: parseInt(id), status: 'OPEN' },
    });

    if (openSessions > 0) {
      return NextResponse.json(
        { error: 'Nao e possivel excluir mesa com sessao aberta' },
        { status: 400 }
      );
    }

    await prisma.mesa.delete({ where: { id: parseInt(id) } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Erro ao excluir mesa' }, { status: 500 });
  }
}
