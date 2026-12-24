import { STORE } from '@/constants';

type StoreHours = (typeof STORE.hours)[number];

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function formatHours({ open, close }: StoreHours): string {
  if (!open) return 'Fechado';
  return `${open} - ${close === '24:00' ? '00:00' : close}`;
}

// Usa o fuso da loja: o servidor roda em UTC
export function isStoreOpen(now = new Date()): boolean {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';

  const day = DAY_NAMES.indexOf(get('weekday'));
  const time = `${get('hour')}:${get('minute')}`;
  const today = STORE.hours.find((h) => (h.days as readonly number[]).includes(day));

  return !!today?.open && time >= today.open && time < today.close;
}

// schema.org: dias sem horario listado sao tratados como fechados
export function openingHoursSpecification() {
  return STORE.hours
    .filter((h) => h.open)
    .map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days.map((d) => DAY_NAMES[d]),
      opens: h.open,
      closes: h.close === '24:00' ? '00:00' : h.close,
    }));
}
