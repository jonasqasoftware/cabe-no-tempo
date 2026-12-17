import { useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { Logo } from './components/Logo';
import { RestaurantCard } from './components/RestaurantCard';
import { ScheduleForm, type FormValues } from './components/ScheduleForm';
import { STATUS_META, StatusIcon } from './components/status';
import { evaluate, type FitStatus, type Restaurant } from './domain/schedule';
import { currentTimeString, formatDuration, formatTime } from './domain/time';

/** Cenário da história: pedir ao meio-dia, reunião às 13h, 20 min para comer. */
export const DEFAULT_VALUES: FormValues = {
  orderTime: '12:00',
  appointmentTime: '13:00',
  mealMinutes: '20',
};

const STATUS_ORDER: FitStatus[] = ['confortavel', 'atencao', 'incompativel'];

function toMinutes(raw: string): number {
  return raw.trim() === '' ? Number.NaN : Number(raw);
}

/** Reordenação animada quando o navegador suporta View Transitions. */
function withTransition(update: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (typeof doc.startViewTransition === 'function' && !reduce) {
    doc.startViewTransition(() => flushSync(update));
  } else {
    update();
  }
}

interface AppProps {
  restaurants: Restaurant[];
  initialValues?: FormValues;
  clock?: () => Date;
}

export default function App({ restaurants, initialValues = DEFAULT_VALUES, clock }: AppProps) {
  const [values, setValues] = useState<FormValues>(initialValues);

  const result = useMemo(
    () =>
      evaluate(
        {
          orderTime: values.orderTime,
          appointmentTime: values.appointmentTime,
          mealMinutes: toMinutes(values.mealMinutes),
        },
        restaurants,
      ),
    [values, restaurants],
  );

  const update = (field: keyof FormValues, value: string) =>
    withTransition(() => setValues((v) => ({ ...v, [field]: value })));

  const announcement = result.ok
    ? `Receber até ${formatTime(result.window.deadline)}. ` +
      STATUS_ORDER.map((s) => `${result.counts[s]} ${STATUS_META[s].label.toLowerCase()}`).join(', ') +
      '.'
    : 'Corrija os campos destacados para ver os restaurantes.';

  return (
    <div className="min-h-dvh">
      <header className="bg-brand-600 pb-16 text-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 pt-4">
          <Logo />
          <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold">Dados simulados</span>
        </div>
        <div className="mx-auto max-w-2xl px-4 pt-6">
          <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
            O almoço que cabe na sua agenda.
          </h1>
          <p className="mt-2 max-w-prose text-brand-100">
            Diga quando é o seu próximo compromisso e quanto tempo você precisa para comer. A gente
            mostra quais pedidos chegam a tempo.
          </p>
        </div>
      </header>

      <main className="mx-auto -mt-12 max-w-2xl px-4 pb-10">
        <ScheduleForm
          values={values}
          errors={result.ok ? [] : result.errors}
          onChange={update}
        />
        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => update('orderTime', currentTimeString(clock?.()))}
            className="min-h-11 rounded-full px-3 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
          >
            Usar o horário atual para o pedido
          </button>
        </div>

        <p role="status" aria-live="polite" className="sr-only" data-testid="announcement">
          {announcement}
        </p>

        {result.ok ? (
          <section aria-labelledby="results-title" className="mt-4">
            <div className="rounded-3xl bg-ink p-4 text-white">
              <h2 id="results-title" className="text-sm font-medium text-white/70">
                Seu pedido precisa chegar até
              </h2>
              <p className="mt-0.5 text-3xl font-extrabold tabular-nums" data-testid="deadline">
                {formatTime(result.window.deadline)}
              </p>
              <p className="mt-1 text-sm text-white/80" data-testid="window-summary">
                {result.window.available > 0
                  ? `Janela de ${formatDuration(result.window.available)} para a entrega, a partir das ${formatTime(result.window.orderAt)}.`
                  : 'Não sobra tempo para a entrega antes da refeição. Considere comer em menos tempo ou pedir mais cedo.'}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Resumo da classificação">
                {STATUS_ORDER.map((s) => (
                  <li
                    key={s}
                    data-testid={`count-${s}`}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${STATUS_META[s].badge}`}
                  >
                    <StatusIcon status={s} className="h-3.5 w-3.5" />
                    {result.counts[s]} {STATUS_META[s].label.toLowerCase()}
                  </li>
                ))}
              </ul>
            </div>

            <h2 className="mt-6 text-lg font-bold">Restaurantes por margem de tempo</h2>
            <p className="text-sm text-muted">Da maior para a menor folga até o horário limite.</p>
            <ol className="mt-3 space-y-3" aria-label="Restaurantes ordenados pela margem de tempo">
              {result.fits.map((fit) => (
                <li key={fit.restaurant.id}>
                  <RestaurantCard fit={fit} window={result.window} />
                </li>
              ))}
            </ol>
          </section>
        ) : (
          <div
            className="mt-4 rounded-3xl border border-dashed border-brand-600/40 bg-brand-50 p-4 text-sm text-brand-800"
            data-testid="invalid-state"
          >
            Ajuste os horários acima para ver quais pedidos cabem no seu tempo.
          </div>
        )}

        <footer className="mt-8 space-y-2 rounded-3xl bg-white p-4 text-xs leading-relaxed text-muted ring-1 ring-line">
          <p>
            <strong className="text-ink">Estimativas não são garantias.</strong> Os tempos de entrega
            são estimativas simuladas e podem variar. A classificação usa o limite superior da
            estimativa, mas atrasos ainda podem acontecer.
          </p>
          <p>
            <strong className="text-ink">Dados simulados.</strong> Restaurantes e tempos de entrega
            são fictícios. Nenhum dado pessoal é coletado: tudo é calculado no seu navegador.
          </p>
          <p>
            Cabe no Tempo é um conceito independente e não oficial, criado por Jonas Davila. Não tem
            vínculo com o iFood nem com qualquer plataforma de delivery. Fotos: Unsplash.
          </p>
        </footer>
      </main>
    </div>
  );
}
