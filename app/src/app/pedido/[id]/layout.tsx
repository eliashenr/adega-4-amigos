import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Acompanhar Pedido | Adega 4 Amigos',
  description: 'Acompanhe o status do seu pedido em tempo real',
};

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
