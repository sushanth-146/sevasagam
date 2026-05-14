export function toTitleCase(value) {
  const text = String(value ?? '');
  return text
    .toLowerCase()
    .replace(/\b([a-z])/g, match => match.toUpperCase());
}

export function normalizeTitleCaseInput(value) {
  return toTitleCase(value).replace(/[ ]{2,}/g, ' ');
}
