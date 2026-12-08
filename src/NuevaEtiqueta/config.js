export const hostapi = "http://localhost:5265";
//export const hostapi = "http://192.168.1.100:3000/polyempaques";

// Normaliza lo que se captura: texto en mayúsculas y el EAN solo con dígitos.
export function normalizarValor(campo, value) {
  if (!campo) return value.toUpperCase();
  if (campo.tipo === 'ean') return value.replace(/\D/g, '').substring(0, 13);
  if (campo.tipo === 'entero' || campo.tipo === 'decimal') return value;
  return value.toUpperCase();
}
