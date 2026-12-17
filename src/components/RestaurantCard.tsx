import { useState } from 'react';
import type { RestaurantFit, Window } from '../domain/schedule';
import { COMFORTABLE_MIN_MARGIN } from '../domain/schedule';
import { formatDuration, formatTime } from '../domain/time';
import { STATUS_META, StatusIcon } from './status';

function marginText(margin: number): string {
  if (margin > 0) return `sobram ${formatDuration(margin)}`;
  if (margin === 0) return 'chega no limite, sem folga';
  return `passa ${formatDuration(margin)} do limite`;
}

function Photo({ url, alt, cuisine }: { url: string; alt: string; cuisine: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    // Fallback próprio quando a foto não carrega (offline, bloqueio de rede etc.).
    return (
      <div
        role="img"
        aria-label={alt}
        data-testid="photo-fallback"
        title={cuisine}
        className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-500 to-brand-800 text-white/90"
      >
        <svg viewBox="0 0 32 32" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="16" cy="17" r="8" />
          <path d="M4 5v7a2 2 0 0 0 2 2v13M8 5v7M6 5v4M28 5c-2 1-3 4-3 8h3v14" />
        </svg>
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      decoding="async"
      width={640}
      height={400}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
    />
  );
}

export function RestaurantCard({ fit, window }: { fit: RestaurantFit; window: Window }) {
  const { restaurant: r, status, margin } = fit;
  const meta = STATUS_META[status];
  const headingId = `r-${r.id}`;

  return (
    <article
      aria-labelledby={headingId}
      data-status={status}
      data-testid="restaurant-card"
      style={{ viewTransitionName: `card-${r.id}` }}
      className={`group overflow-hidden rounded-3xl bg-white shadow-[0_4px_20px_rgba(31,26,28,0.06)] ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(31,26,28,0.1)] ${
        status === 'incompativel' ? 'opacity-90' : ''
      }`}
    >
      <div className="flex gap-3 p-3">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-line sm:h-28 sm:w-28">
          <Photo url={r.imageUrl} alt={r.imageAlt} cuisine={r.cuisine} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 id={headingId} className="truncate text-base font-bold leading-tight">
            {r.name}
          </h3>
          <p className="mt-0.5 truncate text-sm text-muted">{r.cuisine}</p>
          <p className="mt-1 text-sm text-ink">
            Entrega estimada: <span className="font-semibold">{r.etaMin}–{r.etaMax} min</span>
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ring-1 transition-colors duration-300 ${meta.badge}`}
            >
              <StatusIcon status={status} />
              {meta.label}
            </span>
            <span className="font-medium text-ink">{marginText(margin)}</span>
          </p>
        </div>
      </div>

      <details className="border-t border-line">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">
          Como calculamos
          <svg
            viewBox="0 0 20 20"
            className="chevron h-4 w-4 transition-transform duration-200"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M5 8l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <div className="calc-body px-4 pb-4 text-sm text-ink">
          <ol className="space-y-1.5">
            <li>
              <span className="text-muted">Receber até:</span> {formatTime(window.appointmentAt)} −{' '}
              {window.mealMinutes} min de refeição = <strong>{formatTime(window.deadline)}</strong>
            </li>
            <li>
              <span className="text-muted">Chegada no pior caso:</span> {formatTime(window.orderAt)} +{' '}
              {r.etaMax} min (limite superior da estimativa) ={' '}
              <strong>{formatTime(fit.latestArrival)}</strong>
            </li>
            <li>
              <span className="text-muted">Margem:</span> {formatTime(window.deadline)} −{' '}
              {formatTime(fit.latestArrival)} = <strong>{margin} min</strong>
            </li>
            <li>
              <span className="text-muted">Classificação:</span> <strong>{meta.label}</strong> ({meta.rule})
            </li>
          </ol>
          <p className="mt-2 text-xs text-muted">
            No melhor caso, o pedido chegaria às {formatTime(fit.earliestArrival)}. Usamos o limite
            superior para não prometer o que a estimativa não garante. Confortável exige pelo menos{' '}
            {COMFORTABLE_MIN_MARGIN} min de folga.
          </p>
        </div>
      </details>
    </article>
  );
}
