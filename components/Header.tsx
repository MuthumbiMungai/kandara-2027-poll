export default function Header() {
  return (
    <header className="pt-10 pb-6 px-5 text-center">
      <p className="font-mono-tag text-[11px] uppercase text-[color:var(--kd-green)] mb-2">
        Kandara &bull; Murang&apos;a County &bull; Kenya 🇰🇪
      </p>
      <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[color:var(--kd-black)]">
        KANDARA <span className="text-[color:var(--kd-red)]">2027</span>
      </h1>
      <p className="mt-1 text-sm uppercase tracking-[0.2em] text-neutral-500">
        Public Opinion Poll
      </p>
      <div className="spear-divider max-w-[140px] mx-auto mt-5" />
    </header>
  );
}
