import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Comanda Digital | Adega 4 Amigos',
  description: 'Faca seu pedido direto da mesa',
};

export default function MesaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Hide main site header and footer on mesa pages */}
      <style>{`
        header:first-of-type, footer { display: none !important; }
        main { padding-top: 0 !important; }
      `}</style>
      {children}
    </>
  );
}
