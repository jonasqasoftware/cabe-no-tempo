import { parseTime } from './time';

/** Margem mínima (em minutos) para um pedido ser considerado confortável. */
export const COMFORTABLE_MIN_MARGIN = 10;
/** Limites aceitos para o tempo de refeição, em minutos. */
export const MEAL_MIN_MINUTES = 5;
export const MEAL_MAX_MINUTES = 120;

export type FitStatus = 'confortavel' | 'atencao' | 'incompativel';

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  /** Limite inferior da estimativa simulada de entrega, em minutos. */
  etaMin: number;
  /** Limite superior da estimativa simulada de entrega, em minutos. */
  etaMax: number;
  imageUrl: string;
  imageAlt: string;
}

export interface ScheduleInput {
  /** Horário em que o pedido é feito ("HH:MM"). */
  orderTime: string;
  /** Horário do próximo compromisso ("HH:MM"). */
  appointmentTime: string;
  /** Minutos necessários para fazer a refeição. */
  mealMinutes: number;
}

export type ValidationField = 'orderTime' | 'appointmentTime' | 'mealMinutes';

export interface ValidationError {
  field: ValidationField;
  message: string;
}

export interface Window {
  orderAt: number;
  appointmentAt: number;
  mealMinutes: number;
  /** Horário limite para receber o pedido = compromisso − refeição. */
  deadline: number;
  /** Minutos entre o pedido e o horário limite (pode ser ≤ 0). */
  available: number;
}

export interface RestaurantFit {
  restaurant: Restaurant;
  earliestArrival: number;
  latestArrival: number;
  /** Horário limite − chegada no pior caso (limite superior da estimativa). */
  margin: number;
  status: FitStatus;
}

export type Evaluation =
  | { ok: false; errors: ValidationError[] }
  | { ok: true; window: Window; fits: RestaurantFit[]; counts: Record<FitStatus, number> };

/** Classifica uma margem (em minutos) conforme as regras de negócio. */
export function classify(margin: number): FitStatus {
  if (margin >= COMFORTABLE_MIN_MARGIN) return 'confortavel';
  if (margin >= 0) return 'atencao';
  return 'incompativel';
}

/** Valida as entradas do usuário. Retorna a lista de erros (vazia se válido). */
export function validate(input: ScheduleInput): ValidationError[] {
  const errors: ValidationError[] = [];
  const orderAt = parseTime(input.orderTime);
  const appointmentAt = parseTime(input.appointmentTime);

  if (orderAt === null) {
    errors.push({ field: 'orderTime', message: 'Informe um horário de pedido válido (HH:MM).' });
  }
  if (appointmentAt === null) {
    errors.push({
      field: 'appointmentTime',
      message: 'Informe um horário de compromisso válido (HH:MM).',
    });
  }
  if (
    !Number.isInteger(input.mealMinutes) ||
    input.mealMinutes < MEAL_MIN_MINUTES ||
    input.mealMinutes > MEAL_MAX_MINUTES
  ) {
    errors.push({
      field: 'mealMinutes',
      message: `Informe um tempo de refeição inteiro entre ${MEAL_MIN_MINUTES} e ${MEAL_MAX_MINUTES} minutos.`,
    });
  }
  if (orderAt !== null && appointmentAt !== null && appointmentAt <= orderAt) {
    errors.push({
      field: 'appointmentTime',
      message: 'O compromisso precisa ser depois do horário do pedido, no mesmo dia.',
    });
  }
  return errors;
}

/** Calcula a janela de tempo disponível. Pressupõe entradas válidas. */
export function computeWindow(orderAt: number, appointmentAt: number, mealMinutes: number): Window {
  const deadline = appointmentAt - mealMinutes;
  return { orderAt, appointmentAt, mealMinutes, deadline, available: deadline - orderAt };
}

/** Avalia um restaurante contra a janela. A margem usa o limite SUPERIOR da estimativa. */
export function evaluateRestaurant(window: Window, restaurant: Restaurant): RestaurantFit {
  const earliestArrival = window.orderAt + restaurant.etaMin;
  const latestArrival = window.orderAt + restaurant.etaMax;
  const margin = window.deadline - latestArrival;
  return { restaurant, earliestArrival, latestArrival, margin, status: classify(margin) };
}

/** Ordena da maior para a menor margem; empate desfeito pelo nome (determinístico). */
export function sortByMargin(fits: RestaurantFit[]): RestaurantFit[] {
  return [...fits].sort(
    (a, b) => b.margin - a.margin || a.restaurant.name.localeCompare(b.restaurant.name, 'pt-BR'),
  );
}

/** Ponto de entrada: valida, calcula a janela, classifica e ordena. */
export function evaluate(input: ScheduleInput, restaurants: Restaurant[]): Evaluation {
  const errors = validate(input);
  if (errors.length > 0) return { ok: false, errors };

  // Após a validação, os horários são garantidamente válidos.
  const window = computeWindow(
    parseTime(input.orderTime) as number,
    parseTime(input.appointmentTime) as number,
    input.mealMinutes,
  );
  const fits = sortByMargin(restaurants.map((r) => evaluateRestaurant(window, r)));
  const counts: Record<FitStatus, number> = { confortavel: 0, atencao: 0, incompativel: 0 };
  for (const fit of fits) counts[fit.status] += 1;
  return { ok: true, window, fits, counts };
}
