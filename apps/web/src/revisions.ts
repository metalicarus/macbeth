import type { Revision } from '@macbeth/core';
import { i18n } from './i18n';

/** A data da revisão (AAAA-MM-DD) por extenso curto, na língua da interface: "10/12/2026". */
export function revisionDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  if (!year || !month || !day) return date;
  // Lida no fuso local: "2026-12-10" não pode virar dia 9 a oeste de Greenwich.
  return new Intl.DateTimeFormat(i18n.global.locale.value, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(
    new Date(year, month - 1, day),
  );
}

/** O nome da cor; uma cor desconhecida (de uma versão mais nova) aparece como está no arquivo. */
export function revisionColorName(color: string): string {
  const key = `revisions.colors.${color}`;
  return i18n.global.te(key) ? i18n.global.t(key) : color;
}

/** "Revisão azul – 10/12/2026", como vai no PDF e no painel. */
export function revisionLabel(revision: Revision): string {
  return i18n.global.t('revisions.label', { color: revisionColorName(revision.color), date: revisionDate(revision.date) });
}

/** Hoje, no fuso local, como AAAA-MM-DD. */
export function today(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
