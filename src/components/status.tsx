import type { FitStatus } from '../domain/schedule';

interface StatusMeta {
  label: string;
  rule: string;
  badge: string;
  dot: string;
}

/** Cores sempre acompanhadas de ícone e texto: a cor nunca é a única pista. */
export const STATUS_META: Record<FitStatus, StatusMeta> = {
  confortavel: {
    label: 'Confortável',
    rule: 'margem de 10 min ou mais',
    badge: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
    dot: 'bg-emerald-600',
  },
  atencao: {
    label: 'Atenção',
    rule: 'margem entre 0 e 9 min',
    badge: 'bg-amber-50 text-amber-900 ring-amber-200',
    dot: 'bg-amber-500',
  },
  incompativel: {
    label: 'Incompatível',
    rule: 'margem negativa',
    badge: 'bg-rose-50 text-rose-800 ring-rose-200',
    dot: 'bg-rose-600',
  },
};

export function StatusIcon({ status, className = 'h-4 w-4' }: { status: FitStatus; className?: string }) {
  const common = {
    className,
    viewBox: '0 0 20 20',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  if (status === 'confortavel') {
    return (
      <svg {...common}>
        <circle cx="10" cy="10" r="8" />
        <path d="M6.5 10.2l2.4 2.4 4.6-5" />
      </svg>
    );
  }
  if (status === 'atencao') {
    return (
      <svg {...common}>
        <path d="M10 2.8 18 17H2L10 2.8Z" />
        <path d="M10 8v3.5M10 14.2v.1" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="10" cy="10" r="8" />
      <path d="M7 7l6 6M13 7l-6 6" />
    </svg>
  );
}
