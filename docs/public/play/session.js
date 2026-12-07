export const displayNameKey = 'neuronet-demo-username';
const xpKey = 'neuronet-xp';

export function readXp() {
  const saved = JSON.parse(sessionStorage.getItem(xpKey));
  if (saved && typeof saved === 'object') return saved;
  return { total: Number(saved) || 0, sectors: {} };
}

export function awardXp(sector, amount) {
  if (!amount) return;
  const xp = readXp();
  xp.total += amount;
  xp.sectors[sector] = (xp.sectors[sector] ?? 0) + amount;
  sessionStorage.setItem(xpKey, JSON.stringify(xp));
}
