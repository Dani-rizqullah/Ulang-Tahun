const STORAGE_KEY = "langit_ultah_state_v1";

const DEFAULT_STATE = {
  envelopeOpened: false,
  letterRead: false,
  games: {
    balloons: false,
    cards: false,
    jar: false,
  },
  lastLetterUnlocked: false,
  candleBlown: false,
  couponsUsed: {},
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Abaikan jika penyimpanan diblokir browser
  }
}

export function resetState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Abaikan
  }
  return structuredClone(DEFAULT_STATE);
}