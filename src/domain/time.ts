/**
 * Utilitários de horário. Todos os horários são representados internamente
 * como minutos desde 00:00 do mesmo dia (0–1439).
 */

export const MINUTES_PER_DAY = 24 * 60;

const HH_MM = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** Converte "HH:MM" em minutos desde a meia-noite. Retorna null se inválido. */
export function parseTime(value: string): number | null {
  const match = HH_MM.exec(value.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * Formata minutos como "HH:MM". Valores que passam da meia-noite
 * recebem o sufixo " (+1 dia)" para não serem confundidos com a manhã.
 */
export function formatTime(totalMinutes: number): string {
  const dayOffset = Math.floor(totalMinutes / MINUTES_PER_DAY);
  const inDay = ((totalMinutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hh = String(Math.floor(inDay / 60)).padStart(2, '0');
  const mm = String(inDay % 60).padStart(2, '0');
  const suffix = dayOffset > 0 ? ' (+1 dia)' : dayOffset < 0 ? ' (dia anterior)' : '';
  return `${hh}:${mm}${suffix}`;
}

/** Formata uma duração em minutos de forma legível em português. */
export function formatDuration(minutes: number): string {
  const abs = Math.abs(minutes);
  if (abs < 60) return `${abs} min`;
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Horário atual do relógio local, arredondado para o minuto, como "HH:MM". */
export function currentTimeString(now: Date = new Date()): string {
  return formatTime(now.getHours() * 60 + now.getMinutes());
}
