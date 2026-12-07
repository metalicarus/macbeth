/*
 * Primeira abertura do app: abre a peça de exemplo e mostra o guia de
 * boas-vindas, uma vez só. Quem já usava o app antes desta função (tem
 * qualquer preferência ou arquivo recente guardado) não conta como novo.
 */
const KEY = 'macbeth.welcomed';

function detect(): boolean {
  try {
    return !Object.keys(localStorage).some((key) => key.startsWith('macbeth.'));
  } catch {
    return false;
  }
}

// Calculado ao carregar o módulo, antes de as preferências gravarem qualquer coisa.
const firstRun = detect();

/** É a primeira vez que o app abre neste computador (e o guia ainda não foi mostrado). */
export function isFirstRun(): boolean {
  try {
    return firstRun && localStorage.getItem(KEY) === null;
  } catch {
    return false;
  }
}

export function markWelcomed(): void {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    // Sem armazenamento, o guia volta na próxima abertura; nada se perde.
  }
}
