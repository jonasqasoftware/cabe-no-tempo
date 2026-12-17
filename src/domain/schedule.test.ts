import { describe, expect, it } from 'vitest';
import {
  classify,
  computeWindow,
  evaluate,
  evaluateRestaurant,
  sortByMargin,
  validate,
  type Restaurant,
  type ScheduleInput,
} from './schedule';
import { restaurants } from '../data/restaurants';

const make = (id: string, etaMin: number, etaMax: number, name = id): Restaurant => ({
  id,
  name,
  cuisine: 'Teste',
  etaMin,
  etaMax,
  imageUrl: 'x',
  imageAlt: 'x',
});

const story: ScheduleInput = { orderTime: '12:00', appointmentTime: '13:00', mealMinutes: 20 };

describe('classify — valores-limite das regras de negócio', () => {
  it.each([
    [60, 'confortavel'],
    [11, 'confortavel'],
    [10, 'confortavel'], // limite inferior do verde
    [9, 'atencao'], // limite superior do amarelo
    [1, 'atencao'],
    [0, 'atencao'], // limite inferior do amarelo
    [-1, 'incompativel'], // primeiro valor negativo
    [-120, 'incompativel'],
  ] as const)('margem %i → %s', (margin, expected) => {
    expect(classify(margin)).toBe(expected);
  });
});

describe('computeWindow', () => {
  it('calcula o horário limite como compromisso − refeição', () => {
    const w = computeWindow(720, 780, 20);
    expect(w.deadline).toBe(760); // 12:40
    expect(w.available).toBe(40);
  });

  it('permite janela zero ou negativa (refeição maior que o tempo livre)', () => {
    expect(computeWindow(720, 780, 60).available).toBe(0);
    expect(computeWindow(720, 780, 90).available).toBe(-30);
  });
});

describe('evaluateRestaurant', () => {
  const w = computeWindow(720, 780, 20);

  it('usa o limite SUPERIOR da estimativa para a margem', () => {
    const fit = evaluateRestaurant(w, make('a', 10, 30));
    expect(fit.earliestArrival).toBe(730);
    expect(fit.latestArrival).toBe(750);
    expect(fit.margin).toBe(10);
    expect(fit.status).toBe('confortavel');
  });

  it('um restaurante cujo mínimo caberia, mas o máximo não, é incompatível', () => {
    const fit = evaluateRestaurant(w, make('b', 20, 45));
    expect(fit.margin).toBe(-5);
    expect(fit.status).toBe('incompativel');
  });
});

describe('sortByMargin', () => {
  it('ordena da maior para a menor margem e desempata pelo nome', () => {
    const w = computeWindow(720, 780, 20);
    const fits = [
      make('c', 5, 35, 'Zeta'),
      make('a', 5, 20, 'Beta'),
      make('b', 5, 35, 'Alfa'),
    ].map((r) => evaluateRestaurant(w, r));
    expect(sortByMargin(fits).map((f) => f.restaurant.name)).toEqual(['Beta', 'Alfa', 'Zeta']);
  });

  it('não altera o array original', () => {
    const w = computeWindow(720, 780, 20);
    const fits = [make('a', 5, 40), make('b', 5, 10)].map((r) => evaluateRestaurant(w, r));
    const snapshot = [...fits];
    sortByMargin(fits);
    expect(fits).toEqual(snapshot);
  });
});

describe('validate — horários inválidos', () => {
  it('aceita o cenário da história', () => {
    expect(validate(story)).toEqual([]);
  });

  it.each(['', '25:00', '12:61', 'meio-dia'])('rejeita horário de pedido %j', (orderTime) => {
    expect(validate({ ...story, orderTime }).map((e) => e.field)).toEqual(['orderTime']);
  });

  it.each(['', '24:00', '1300'])('rejeita horário de compromisso %j', (appointmentTime) => {
    expect(validate({ ...story, appointmentTime }).map((e) => e.field)).toEqual([
      'appointmentTime',
    ]);
  });

  it.each([
    [4, false],
    [5, true],
    [120, true],
    [121, false],
    [0, false],
    [-10, false],
    [20.5, false],
    [Number.NaN, false],
  ])('tempo de refeição %d válido? %s', (mealMinutes, ok) => {
    expect(validate({ ...story, mealMinutes }).length === 0).toBe(ok);
  });

  it('rejeita compromisso igual ao horário do pedido', () => {
    const errors = validate({ ...story, appointmentTime: '12:00' });
    expect(errors).toHaveLength(1);
    expect(errors[0]?.message).toMatch(/depois do horário do pedido/);
  });

  it('rejeita compromisso antes do pedido (não cruzamos a meia-noite)', () => {
    expect(validate({ ...story, orderTime: '23:30', appointmentTime: '00:30' })).toHaveLength(1);
  });

  it('aceita compromisso 1 minuto depois do pedido', () => {
    expect(validate({ ...story, appointmentTime: '12:01', mealMinutes: 5 })).toEqual([]);
  });

  it('reporta todos os erros de uma vez', () => {
    const errors = validate({ orderTime: '', appointmentTime: 'x', mealMinutes: 0 });
    expect(errors.map((e) => e.field).sort()).toEqual([
      'appointmentTime',
      'mealMinutes',
      'orderTime',
    ]);
  });
});

describe('evaluate — cenário completo com os dados simulados', () => {
  it('retorna os erros quando a entrada é inválida', () => {
    const r = evaluate({ ...story, mealMinutes: 0 }, restaurants);
    expect(r.ok).toBe(false);
  });

  it('classifica e ordena o cenário 12:00 → 13:00 com 20 min de refeição', () => {
    const r = evaluate(story, restaurants);
    if (!r.ok) throw new Error('esperava avaliação válida');
    expect(r.window.deadline).toBe(760);
    expect(r.fits.map((f) => f.margin)).toEqual([20, 15, 10, 9, 5, 0, -1, -10]);
    expect(r.fits.map((f) => f.status)).toEqual([
      'confortavel',
      'confortavel',
      'confortavel',
      'atencao',
      'atencao',
      'atencao',
      'incompativel',
      'incompativel',
    ]);
    expect(r.counts).toEqual({ confortavel: 3, atencao: 3, incompativel: 2 });
  });

  it('tudo fica incompatível quando não sobra janela', () => {
    const r = evaluate({ ...story, mealMinutes: 60 }, restaurants);
    if (!r.ok) throw new Error('esperava avaliação válida');
    expect(r.counts).toEqual({ confortavel: 0, atencao: 0, incompativel: 8 });
  });

  it('lista vazia de restaurantes gera contagens zeradas', () => {
    const r = evaluate(story, []);
    expect(r.ok && r.counts).toEqual({ confortavel: 0, atencao: 0, incompativel: 0 });
  });
});

describe('integridade dos dados simulados', () => {
  it.each(restaurants.map((r) => [r.name, r] as const))('%s tem estimativa coerente', (_, r) => {
    expect(Number.isInteger(r.etaMin) && Number.isInteger(r.etaMax)).toBe(true);
    expect(r.etaMin).toBeGreaterThan(0);
    expect(r.etaMax).toBeGreaterThanOrEqual(r.etaMin);
    expect(r.imageAlt.length).toBeGreaterThan(0);
  });

  it('ids são únicos', () => {
    expect(new Set(restaurants.map((r) => r.id)).size).toBe(restaurants.length);
  });
});
