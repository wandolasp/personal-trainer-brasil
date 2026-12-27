import { BadgeCheck, CircleHelp, ShieldCheck } from "lucide-react";

type TrustLevel = "verified" | "claimed" | "informed" | "unclaimed" | "unverified" | "missing";

type TrustBadgeProps = {
  level: TrustLevel;
  showLabel?: boolean;
};

const labels: Record<TrustLevel, string> = {
  verified: "CREF conferido",
  claimed: "Perfil reivindicado",
  informed: "Informação enviada",
  unclaimed: "Perfil não reivindicado",
  unverified: "CREF não conferido",
  missing: "Não informado",
};

export default function TrustBadge({ level, showLabel = true }: TrustBadgeProps) {
  const Icon = level === "verified" ? BadgeCheck : level === "claimed" ? ShieldCheck : CircleHelp;
  return (
    <span className={`trust-badge trust-${level}`} title={labels[level]}>
      <Icon size={15} aria-hidden="true" />
      {showLabel && <span>{labels[level]}</span>}
    </span>
  );
}
