export function digitoVerificadorEan13(doce) {
  let suma = 0;
  for (let i = 0; i < 12; i++) {
    const d = Number(doce[i]);
    suma += i % 2 === 0 ? d : d * 3;
  }
  return (10 - (suma % 10)) % 10;
}

export function esEan13Valido(ean) {
  if (!/^\d{13}$/.test(ean || '')) return false;
  return digitoVerificadorEan13(ean.substring(0, 12)) === Number(ean[12]);
}

export const esPositivo = (v) => v !== '' && v !== null && !isNaN(Number(v)) && Number(v) > 0;
export const esEnteroPositivo = (v) => esPositivo(v) && Number.isInteger(Number(v));
export const vacio = (v) => v === null || v === undefined || String(v).trim() === '';

// Campos que comparten el catálogo y la etiqueta.
export const camposProducto = [
  { name: 'nombreProducto', label: 'Nombre del producto', placeholder: 'Ej: CINTA 48mm X 100m', tipo: 'texto' },
  { name: 'color', label: 'Color', placeholder: 'Ej: KRAFT', tipo: 'texto' },
  { name: 'codigoProducto', label: 'Código del producto', placeholder: 'Ej: 88107013700', tipo: 'texto' },
  { name: 'modelo', label: 'Modelo', placeholder: 'Ej: NTK-810', tipo: 'texto' },
  { name: 'contenidoCantidad', label: 'Contenido (cantidad)', placeholder: 'Ej: 10', tipo: 'entero' },
  { name: 'contenidoUnidad', label: 'Contenido (unidad)', placeholder: 'Ej: ROLLOS', tipo: 'texto' },
  { name: 'pesoBrutoKg', label: 'Peso bruto (kg)', placeholder: 'Ej: 12.86', tipo: 'decimal' },
  { name: 'volumenM3', label: 'Volumen (m³)', placeholder: 'Ej: 0.0217', tipo: 'decimal' },
  { name: 'ean13', label: 'Código de barras EAN-13', placeholder: '13 dígitos', tipo: 'ean' },
];

// Devuelve { campo: 'mensaje' } con los errores encontrados.
export function validar(registro, campos) {
  const errores = {};
  campos.forEach(({ name, tipo }) => {
    const v = registro[name];
    if (vacio(v)) errores[name] = 'Campo requerido.';
    else if (tipo === 'entero' && !esEnteroPositivo(v)) errores[name] = 'Debe ser un número entero mayor a cero.';
    else if (tipo === 'decimal' && !esPositivo(v)) errores[name] = 'Debe ser un número mayor a cero.';
    else if (tipo === 'ean' && !esEan13Valido(String(v))) errores[name] = 'EAN-13 inválido: deben ser 13 dígitos y el último debe ser el verificador correcto.';
  });
  return errores;
}
