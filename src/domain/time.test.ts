import { describe, expect, it } from 'vitest';
import { currentTimeString, formatDuration, formatTime, parseTime } from './time';

describe('parseTime', () => {
  it.each([
    ['00:00', 0],
    ['12:00', 720],
    ['13:05', 785],
    ['23:59', 1439],
    [' 09:30 ', 570],
  ])('converte %j em %i minutos', (input, expected) => {
    expect(parseTime(input)).toBe(expected);
  });

  it.each(['', '24:00', '12:60', '9:30', '12:3', '12h00', 'abc', '12:00:00', '-01:00', '99:99'])(
    'rejeita o valor inválido %j',
    (input) => {
      expect(parseTime(input)).toBeNull();
    },
  );
});

describe('formatTime', () => {
  it.each([
    [0, '00:00'],
    [5, '00:05'],
    [760, '12:40'],
    [1439, '23:59'],
    [1440, '00:00 (+1 dia)'],
    [1470, '00:30 (+1 dia)'],
    [-10, '23:50 (dia anterior)'],
  ])('formata %i como %j', (input, expected) => {
    expect(formatTime(input)).toBe(expected);
  });
});

describe('formatDuration', () => {
  it.each([
    [0, '0 min'],
    [9, '9 min'],
    [-1, '1 min'],
    [60, '1 h'],
    [75, '1 h 15 min'],
  ])('formata %i como %j', (input, expected) => {
    expect(formatDuration(input)).toBe(expected);
  });
});

describe('currentTimeString', () => {
  it('usa horas e minutos locais do relógio injetado', () => {
    expect(currentTimeString(new Date(2026, 0, 1, 9, 7, 59))).toBe('09:07');
  });

  it('usa o relógio real quando nenhum é informado', () => {
    expect(currentTimeString()).toMatch(/^\d{2}:\d{2}$/);
  });
});
