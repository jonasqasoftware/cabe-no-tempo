/** Marca própria do Cabe no Tempo: um relógio-prato com o ponteiro "servindo". */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <rect width="40" height="40" rx="11" fill="#fff" />
        <circle cx="20" cy="21.5" r="11" fill="none" stroke="#C8102E" strokeWidth="3.2" />
        <path d="M20 21.5v-6.2M20 21.5l5 3" stroke="#C8102E" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M16.2 6.2h7.6" stroke="#C8102E" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
      <span className="text-lg font-extrabold tracking-tight text-white">
        Cabe no <span className="text-brand-100">Tempo</span>
      </span>
    </span>
  );
}
