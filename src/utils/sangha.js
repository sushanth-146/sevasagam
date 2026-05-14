const SANGHA_OPTIONS = [
  { id: 0, label: 'NA' },
  { id: 2, label: 'Billava Samaja Seva Sangha' },
  { id: 3, label: 'Billava Sanga Nitte' },
];

const normalizeText = value => String(value || '').trim().toLowerCase();
const isPlaceholderSangha = value => ['na', 'n/a', '-', 'null', 'undefined', '0', ''].includes(normalizeText(value));

export function getSanghaOptions() {
  return SANGHA_OPTIONS.filter(item => item.id !== 0 && !isPlaceholderSangha(item.label));
}

export function findSanghaById(id) {
  const numericId = Number(id || 0);
  if (!numericId) {
    return null;
  }

  return getSanghaOptions().find(item => item.id === numericId) || null;
}

export function findSanghaByLabel(label) {
  const normalizedLabel = normalizeText(label);
  if (!normalizedLabel || isPlaceholderSangha(normalizedLabel)) {
    return null;
  }

  return getSanghaOptions().find(item => normalizeText(item.label) === normalizedLabel) || null;
}

export function resolveSanghaLabel(value) {
  if (isPlaceholderSangha(value)) {
    return '';
  }

  const directMatch = findSanghaByLabel(value);
  if (directMatch) {
    return directMatch.label;
  }

  const idMatch = findSanghaById(value);
  if (idMatch) {
    return idMatch.label;
  }

  return isPlaceholderSangha(value) ? '' : String(value || '').trim();
}
