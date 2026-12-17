import type { ValidationError, ValidationField } from '../domain/schedule';
import { MEAL_MAX_MINUTES, MEAL_MIN_MINUTES } from '../domain/schedule';

export interface FormValues {
  orderTime: string;
  appointmentTime: string;
  mealMinutes: string;
}

interface Props {
  values: FormValues;
  errors: ValidationError[];
  onChange: (field: keyof FormValues, value: string) => void;
}

const MEAL_PRESETS = [15, 20, 30, 45];

function fieldErrors(errors: ValidationError[], field: ValidationField) {
  return errors.filter((e) => e.field === field);
}

function ErrorText({ id, errors }: { id: string; errors: ValidationError[] }) {
  if (errors.length === 0) return null;
  return (
    <p id={id} className="mt-1.5 text-sm font-medium text-brand-700">
      {errors.map((e) => e.message).join(' ')}
    </p>
  );
}

const inputBase =
  'mt-1 block rounded-xl border bg-white px-3 py-2.5 text-base font-semibold text-ink shadow-sm transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none';

export function ScheduleForm({ values, errors, onChange }: Props) {
  const orderErr = fieldErrors(errors, 'orderTime');
  const apptErr = fieldErrors(errors, 'appointmentTime');
  const mealErr = fieldErrors(errors, 'mealMinutes');
  const border = (has: boolean) => (has ? 'border-brand-600' : 'border-line');

  return (
    <form
      aria-label="Sua janela de tempo"
      className="rounded-3xl bg-white p-4 shadow-[0_8px_30px_rgba(31,26,28,0.08)] ring-1 ring-line sm:p-5"
      onSubmit={(e) => e.preventDefault()}
      noValidate
    >
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="orderTime" className="text-sm font-medium text-muted">
            Vou pedir às
          </label>
          <input
            id="orderTime"
            name="orderTime"
            type="time"
            required
            value={values.orderTime}
            onChange={(e) => onChange('orderTime', e.target.value)}
            aria-invalid={orderErr.length > 0}
            aria-describedby={orderErr.length > 0 ? 'orderTime-error' : undefined}
            className={`${inputBase} w-full ${border(orderErr.length > 0)}`}
          />
          <ErrorText id="orderTime-error" errors={orderErr} />
        </div>
        <div>
          <label htmlFor="appointmentTime" className="text-sm font-medium text-muted">
            Próximo compromisso
          </label>
          <input
            id="appointmentTime"
            name="appointmentTime"
            type="time"
            required
            value={values.appointmentTime}
            onChange={(e) => onChange('appointmentTime', e.target.value)}
            aria-invalid={apptErr.length > 0}
            aria-describedby={apptErr.length > 0 ? 'appointmentTime-error' : undefined}
            className={`${inputBase} w-full ${border(apptErr.length > 0)}`}
          />
          <ErrorText id="appointmentTime-error" errors={apptErr} />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="mealMinutes" className="text-sm font-medium text-muted">
          Tempo para comer (minutos)
        </label>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <input
            id="mealMinutes"
            name="mealMinutes"
            type="number"
            inputMode="numeric"
            min={MEAL_MIN_MINUTES}
            max={MEAL_MAX_MINUTES}
            step={1}
            required
            value={values.mealMinutes}
            onChange={(e) => onChange('mealMinutes', e.target.value)}
            aria-invalid={mealErr.length > 0}
            aria-describedby={
              mealErr.length > 0 ? 'mealMinutes-hint mealMinutes-error' : 'mealMinutes-hint'
            }
            className={`${inputBase} mt-0 w-24 ${border(mealErr.length > 0)}`}
          />
          <div className="flex gap-1.5" role="group" aria-label="Atalhos de tempo de refeição">
            {MEAL_PRESETS.map((m) => {
              const active = values.mealMinutes === String(m);
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange('mealMinutes', String(m))}
                  className={`min-h-11 min-w-11 rounded-full px-3 text-sm font-semibold transition active:scale-95 ${
                    active
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'bg-brand-50 text-brand-700 hover:bg-brand-100'
                  }`}
                >
                  {m} min
                </button>
              );
            })}
          </div>
        </div>
        <p id="mealMinutes-hint" className="mt-1.5 text-xs text-muted">
          Entre {MEAL_MIN_MINUTES} e {MEAL_MAX_MINUTES} minutos.
        </p>
        <ErrorText id="mealMinutes-error" errors={mealErr} />
      </div>
    </form>
  );
}
