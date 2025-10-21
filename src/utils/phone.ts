export function normalizePhone(input: string): string {
  let p = input.replace(/\s|-/g, '');
  if (!p.startsWith('+')) {
    // Default to +86 if leading 0 or 1? Safer: require country code. For demo, assume +86 when 11 digits starting with 1
    if (/^1\d{10}$/.test(p)) return `+86${p}`;
  }
  return p;
}

export function isValidPhone(input: string): boolean {
  const p = normalizePhone(input);
  return /^\+?[1-9]\d{7,14}$/.test(p);
}

export function maskPhone(phone: string): string {
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
}
