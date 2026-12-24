import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Brand from "./Brand";

type SiteHeaderProps = {
  ctaHref?: string;
  ctaLabel?: string;
  children?: React.ReactNode;
};

export default function SiteHeader({ ctaHref = "/cadastro", ctaLabel = "Cadastre seu perfil", children }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <Brand />
      {children || (
        <nav aria-label="Navegação principal">
          <Link href="/#como-funciona">Como funciona</Link>
          <Link href="/#para-profissionais">Para profissionais</Link>
          <Link href="/#seguranca">Segurança</Link>
        </nav>
      )}
      <Link href={ctaHref} className="header-cta">
        {ctaLabel} <ArrowRight size={16} />
      </Link>
    </header>
  );
}
