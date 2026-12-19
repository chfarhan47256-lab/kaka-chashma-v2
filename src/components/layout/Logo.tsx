import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center ${className}`}>
      <span className="font-display text-xl font-semibold tracking-[0.15em] text-brand-black md:text-2xl">
        KAKA
      </span>
      <span className="mx-1.5 h-4 w-px bg-brand-gold md:h-5" />
      <span className="font-display text-xl font-light tracking-[0.2em] text-brand-dark md:text-2xl">
        CHASHMA
      </span>
    </Link>
  );
}

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <span className="font-display text-2xl font-semibold tracking-[0.2em] text-brand-black">
        KC
      </span>
      <span className="mt-0.5 h-0.5 w-8 bg-brand-gold" />
    </div>
  );
}
