import Link from "next/link";

type BrandProps = {
  className?: string;
};

export default function Brand({ className = "" }: BrandProps) {
  return (
    <Link href="/" className={`brand ${className}`.trim()} aria-label="Personal Trainer Brasil, início">
      <span className="brand-mark">PT</span>
      <span>
        personal<span>trainer</span><b>.br</b>
      </span>
    </Link>
  );
}
