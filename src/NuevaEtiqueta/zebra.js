// Impresión directa a la Zebra USB mediante Zebra Browser Print.
// Browser Print es un servicio gratuito de Zebra que se instala en la PC donde
// está conectada la impresora; escucha en localhost:9100 (http) / 9101 (https).

const baseBrowserPrint = () =>
  window.location.protocol === 'https:' ? 'https://localhost:9101' : 'http://localhost:9100';

// Se usa text/plain para que el navegador no haga una petición previa (preflight) de CORS.
const opcionesTexto = (body) => ({
  method: 'POST',
  headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
  body,
});

export async function obtenerImpresora() {
  let res;
  try {
    res = await fetch(`${baseBrowserPrint()}/default?type=printer`);
  } catch {
    throw new Error("Zebra Browser Print no está abierto en esta PC.");
  }
  const texto = await res.text();
  if (!texto) {
    throw new Error('Browser Print no tiene una impresora predeterminada. Ábrelo y selecciona la Zebra.');
  }
  return JSON.parse(texto);
}

export async function imprimirZpl(zpl) {
  const device = await obtenerImpresora();
  const res = await fetch(`${baseBrowserPrint()}/write`, opcionesTexto(JSON.stringify({ device, data: zpl })));
  if (!res.ok) {
    throw new Error(`La impresora respondió ${res.status}: ${await res.text()}`);
  }
  return device.name;
}

export function descargarZpl(zpl, nombre) {
  const blob = new Blob([zpl], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  a.click();
  window.URL.revokeObjectURL(url);
}
