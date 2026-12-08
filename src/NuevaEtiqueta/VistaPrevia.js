// Vista previa aproximada de la etiqueta 4" x 3" (la impresión real la hace la Zebra con ZPL).
const borde = '2px solid #000';
const titulo = { fontSize: 9, fontWeight: 'bold', textAlign: 'left' };
const valor = { fontWeight: 'bold', textAlign: 'center', lineHeight: 1.1, wordBreak: 'break-word' };
const celda = { padding: '3px 5px', overflow: 'hidden' };

function VistaPrevia({ e }) {
  const num = (v, dec) => (v === '' || v === null || isNaN(Number(v)) ? '' : Number(v).toFixed(dec));
  return (
    <div style={{
      width: 400, height: 300, border: borde, display: 'grid', margin: '0 auto', background: '#fff',
      gridTemplateColumns: '120px 92px 84px 104px',
      gridTemplateRows: '75px 67px 72px 1fr',
    }}>
      <div style={{ ...celda, gridRow: '1', gridColumn: '1 / 4', borderRight: borde, borderBottom: borde }}>
        <div style={titulo}>NOMBRE DEL PRODUCTO:</div>
        <div style={{ ...valor, fontSize: 17 }}>{e.nombreProducto}</div>
      </div>
      <div style={{ ...celda, gridRow: '1', gridColumn: '4', borderBottom: borde }}>
        <div style={titulo}>COLOR:</div>
        <div style={{ ...valor, fontSize: 20 }}>{e.color}</div>
      </div>
      <div style={{ ...celda, gridRow: '2', gridColumn: '1 / 3', borderRight: borde, borderBottom: borde }}>
        <div style={titulo}>CÓDIGO DEL PRODUCTO:</div>
        <div style={{ ...valor, fontSize: 22 }}>{e.codigoProducto}</div>
      </div>
      <div style={{ ...celda, gridRow: '2', gridColumn: '3', borderRight: borde, borderBottom: borde }}>
        <div style={titulo}>MODELO:</div>
        <div style={{ ...valor, fontSize: 16 }}>{e.modelo}</div>
      </div>
      <div style={{ ...celda, gridRow: '2 / 4', gridColumn: '4', borderBottom: borde }}>
        <div style={titulo}>CONTENIDO:</div>
        <div style={{ ...valor, fontSize: 40 }}>{e.contenidoCantidad}</div>
        <div style={{ ...valor, fontSize: 18 }}>{e.contenidoUnidad}</div>
      </div>
      <div style={{ ...celda, gridRow: '3', gridColumn: '1 / 4', borderRight: borde, borderBottom: borde }}>
        <div style={titulo}>LOTE:</div>
        <div style={{ ...valor, fontSize: 28, textAlign: 'left', paddingLeft: 10 }}>{e.lote}</div>
      </div>
      <div style={{ ...celda, gridRow: '4', gridColumn: '1', borderRight: borde }}>
        <div style={titulo}>PESO BRUTO:</div>
        <div style={{ ...valor, fontSize: 17 }}>{num(e.pesoBrutoKg, 2)} Kg</div>
      </div>
      <div style={{ ...celda, gridRow: '4', gridColumn: '2', borderRight: borde }}>
        <div style={titulo}>VOLUMEN:</div>
        <div style={{ ...valor, fontSize: 15 }}>{num(e.volumenM3, 4)} m³</div>
      </div>
      <div style={{ ...celda, gridRow: '4', gridColumn: '3 / 5', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{
          width: '85%', height: 34,
          background: 'repeating-linear-gradient(90deg,#000 0 2px,#fff 2px 4px,#000 4px 5px,#fff 5px 8px)',
        }} />
        <div style={{ fontSize: 12, letterSpacing: 2 }}>{e.ean13}</div>
      </div>
    </div>
  );
}

export default VistaPrevia;
