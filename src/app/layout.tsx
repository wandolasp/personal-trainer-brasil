import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Personal Trainer Brasil | Encontre um profissional perto de você",
  description: "Encontre personal trainers verificados por cidade, bairro, objetivo e modalidade. Compare perfis e escolha o treino ideal para você.",
  openGraph: {
    title: "Encontre um personal trainer perto de você",
    description: "Compare profissionais por local, objetivo e modalidade.",
    type: "website",
    locale: "pt_BR",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
