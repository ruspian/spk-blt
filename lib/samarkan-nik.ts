export function samarkanNik(nik: string): string {
  if (nik.length < 9) return "*".repeat(nik.length);
  return `${nik.slice(0, 4)}${"*".repeat(nik.length - 8)}${nik.slice(-4)}`;
}
