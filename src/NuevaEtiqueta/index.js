import '../App.css';
import loader from '../assets/loader.gif';
import {
  Form, FormGroup, Input, Row, Col, Modal, ModalFooter, Label,
  Alert, Button, Table, ModalBody, ModalHeader, FormFeedback
} from 'reactstrap';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Catalogo from './Catalogo';
import CampoFormulario from './CampoFormulario';
import VistaPrevia from './VistaPrevia';
import { camposProducto, validar } from './validaciones';
import { hostapi, normalizarValor } from './config';
import { imprimirZpl, descargarZpl } from './zebra';

const camposEtiqueta = [
  ...camposProducto,
  { name: 'lote', label: 'Lote', placeholder: 'Ej: IMP-310', tipo: 'texto' },
  { name: 'copias', label: 'Copias', placeholder: 'Ej: 1', tipo: 'entero' },
];

const etiquetaVacia = {
  idEtiqueta: 0, idProductoCatalogo: null,
  nombreProducto: '', color: '', codigoProducto: '', modelo: '',
  contenidoCantidad: '', contenidoUnidad: '', lote: '', pesoBrutoKg: '', volumenM3: '', ean13: '',
  copias: 1,
};

function NuevaEtiqueta() {
  const [etiquetas, setEtiquetas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [modal, setModal] = useState(false);
  const [modalCatalogo, setModalCatalogo] = useState(false);
  const [modalProcesando, setModalProcesando] = useState(false);
  const [current, setCurrent] = useState(etiquetaVacia);
  const [errores, setErrores] = useState({});
  const [aEliminar, setAEliminar] = useState(null);
  const [aImprimir, setAImprimir] = useState(null);
  const [copiasImprimir, setCopiasImprimir] = useState(1);
  const [zplFallido, setZplFallido] = useState(null);

  const getEtiquetas = () => {
    setModalProcesando(true);
    axios.get(`${hostapi}/api/EtiquetaProducto`)
      .then(res => setEtiquetas(Array.isArray(res.data) ? res.data : []))
      .catch(err => alert(`Error:\n${err}`))
      .finally(() => setModalProcesando(false));
  };

  const getProductos = () => {
    axios.get(`${hostapi}/api/ProductoCatalogo`)
      .then(res => setProductos(Array.isArray(res.data) ? res.data : []))
      .catch(err => alert(`Error:\n${err}`));
  };

  useEffect(() => {
    getEtiquetas();
    getProductos();
  }, []);

  const abrirForm = (etiqueta) => {
    setCurrent(etiqueta ? { ...etiqueta } : etiquetaVacia);
    setErrores({});
    setModal(true);
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    const campo = camposEtiqueta.find(c => c.name === name);
    setCurrent({ ...current, [name]: normalizarValor(campo, value) });
  };

  // Al elegir un producto del catálogo se llenan sus datos; se pueden ajustar después.
  const seleccionarProducto = (e) => {
    const id = Number(e.target.value);
    const p = productos.find(x => x.idProductoCatalogo === id);
    if (!p) {
      setCurrent({ ...current, idProductoCatalogo: null });
      return;
    }
    const datos = {};
    camposProducto.forEach(c => { datos[c.name] = p[c.name]; });
    setCurrent({ ...current, ...datos, idProductoCatalogo: p.idProductoCatalogo });
  };

  const guardar = (e) => {
    e.preventDefault();
    const errs = validar(current, camposEtiqueta);
    setErrores(errs);
    if (Object.keys(errs).length > 0) return;

    const datos = {
      ...current,
      contenidoCantidad: Number(current.contenidoCantidad),
      pesoBrutoKg: Number(current.pesoBrutoKg),
      volumenM3: Number(current.volumenM3),
      copias: Number(current.copias),
    };
    const nueva = current.idEtiqueta === 0;
    setModalProcesando(true);
    const peticion = nueva
      ? axios.post(`${hostapi}/api/EtiquetaProducto`, datos)
      : axios.put(`${hostapi}/api/EtiquetaProducto`, datos);
    peticion
      .then(res => {
        if (res.data.status !== 'success') {
          alert(res.data.mensaje);
          return;
        }
        setModal(false);
        getEtiquetas();
        // Una etiqueta nueva se ofrece para imprimir de inmediato.
        if (nueva) abrirImprimir({ ...datos, idEtiqueta: res.data.idEtiqueta });
      })
      .catch(err => alert(`Error:\n${err}`))
      .finally(() => setModalProcesando(false));
  };

  const eliminar = () => {
    axios.delete(`${hostapi}/api/EtiquetaProducto/${aEliminar.idEtiqueta}`)
      .then(res => {
        if (res.data.status !== 'success') alert(res.data.mensaje);
        getEtiquetas();
      })
      .catch(err => alert(`Error:\n${err}`));
    setAEliminar(null);
  };

  const abrirImprimir = (etiqueta) => {
    setCopiasImprimir(etiqueta.copias || 1);
    setZplFallido(null);
    setAImprimir(etiqueta);
  };

  const imprimir = async () => {
    const copias = Math.max(1, parseInt(copiasImprimir, 10) || 1);
    setModalProcesando(true);
    let zpl = null;
    try {
      const res = await axios.get(
        `${hostapi}/api/EtiquetaProducto/Zpl/${aImprimir.idEtiqueta}`,
        { params: { copias }, responseType: 'text' }
      );
      zpl = res.data;
      const impresora = await imprimirZpl(zpl);
      setAImprimir(null);
      getEtiquetas();
      alert(`Se enviaron ${copias} etiqueta(s) a ${impresora}.`);
    } catch (err) {
      if (zpl) {
        // El ZPL se generó pero Browser Print no respondió: se ofrece descargarlo.
        setZplFallido({ zpl, mensaje: err.message });
        getEtiquetas();
      } else {
        alert(`Error al generar la etiqueta:\n${err}`);
      }
    } finally {
      setModalProcesando(false);
    }
  };

  return (
    <>
      <Row>
        <Col xs="7">
          <p style={{ textAlign: 'left', fontSize: '2em' }}>Etiquetas de producto</p>
        </Col>
        <Col xs="5" style={{ textAlign: 'right' }}>
          <Button className="btnForm" type="button" color="secondary" onClick={() => setModalCatalogo(true)}>
            <span className="fa-solid fa-boxes-stacked"></span> Catálogo de productos
          </Button>{' '}
          <Button className="btnForm" type="button" color="primary" onClick={() => abrirForm(null)}>
            <span className="fa-regular fa-clipboard"></span> Agregar etiqueta
          </Button>
        </Col>
      </Row>

      <hr />

      <Row>
        <Col xs="12">
          <Table striped>
            <thead>
              <tr>
                <th style={{ width: '22%' }}>Nombre del producto</th>
                <th>Color</th>
                <th>Código</th>
                <th>Modelo</th>
                <th>Contenido</th>
                <th>Lote</th>
                <th>Peso bruto (kg)</th>
                <th>Volumen (m³)</th>
                <th>EAN-13</th>
                <th>Impresas</th>
                <th>Fecha</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {etiquetas.map(e => (
                <tr key={e.idEtiqueta}>
                  <td style={{ textAlign: 'left' }}>{e.nombreProducto}</td>
                  <td>{e.color}</td>
                  <td>{e.codigoProducto}</td>
                  <td>{e.modelo}</td>
                  <td>{e.contenidoCantidad} {e.contenidoUnidad}</td>
                  <td>{e.lote}</td>
                  <td>{e.pesoBrutoKg}</td>
                  <td>{e.volumenM3}</td>
                  <td>{e.ean13}</td>
                  <td>{e.impresiones}</td>
                  <td>{e.timestamp ? e.timestamp.substring(0, 16).replace('T', ' ') : ''}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <Button color="primary" type="button" onClick={() => abrirForm(e)}>
                      <span className="fa-solid fa-pencil"></span>
                    </Button>
                    <Button color="success" type="button" onClick={() => abrirImprimir(e)}>
                      <span className="fa-solid fa-print"></span>
                    </Button>
                    <Button color="danger" type="button" onClick={() => setAEliminar(e)}>
                      <span className="fa-solid fa-xmark"></span>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Col>
      </Row>

      {/* Formulario de captura */}
      <Modal isOpen={modal} toggle={() => setModal(false)} backdrop="static" size="xl">
        <Form onSubmit={guardar}>
          <ModalHeader toggle={() => setModal(false)}>
            {current.idEtiqueta === 0 ? 'Nueva etiqueta.' : 'Editar etiqueta.'}
          </ModalHeader>
          <ModalBody>
            <Alert color="warning"><h5>Los campos marcados con * son requeridos.</h5></Alert>
            <Row>
              <Col lg="6">
                <FormGroup>
                  <Label>Producto del catálogo</Label>
                  <Input type="select" value={current.idProductoCatalogo ?? ''} onChange={seleccionarProducto}>
                    <option value="">-- Captura manual --</option>
                    {productos.map(p => (
                      <option key={p.idProductoCatalogo} value={p.idProductoCatalogo}>
                        {p.nombreProducto} · {p.color} · {p.codigoProducto}
                      </option>
                    ))}
                  </Input>
                </FormGroup>
                <Row>
                  {camposEtiqueta.map(campo => (
                    <Col md={campo.name === 'nombreProducto' ? 12 : 6} key={campo.name}>
                      <CampoFormulario
                        campo={campo}
                        valor={current[campo.name]}
                        onChange={onChange}
                        error={errores[campo.name]}
                      />
                    </Col>
                  ))}
                </Row>
              </Col>
              <Col lg="6">
                <Label>Vista previa (4" x 3")</Label>
                <VistaPrevia e={current} />
              </Col>
            </Row>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" type="button" onClick={() => setModal(false)}>
              <span className="fa-solid fa-xmark"></span> Cerrar
            </Button>
            <Button color="success" type="submit">
              <span className="fa-regular fa-save"></span> Guardar
            </Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* Impresión */}
      <Modal isOpen={aImprimir !== null} toggle={() => setAImprimir(null)}>
        <ModalHeader toggle={() => setAImprimir(null)}>Imprimir etiqueta.</ModalHeader>
        <ModalBody>
          <p>{aImprimir?.nombreProducto} · Lote {aImprimir?.lote}</p>
          <FormGroup>
            <Label>Número de copias</Label>
            <Input
              type="number" min="1" step="1"
              value={copiasImprimir}
              onChange={e => setCopiasImprimir(e.target.value)}
              invalid={!(parseInt(copiasImprimir, 10) >= 1)}
            />
            <FormFeedback>Captura al menos 1 copia.</FormFeedback>
          </FormGroup>
          {zplFallido &&
            <Alert color="danger">
              No se pudo enviar a la Zebra: {zplFallido.mensaje}<br />
              Revisa que Zebra Browser Print esté abierto en esta PC y que tenga la Zebra como
              impresora predeterminada. También puedes descargar el archivo ZPL.
              <div style={{ marginTop: 8 }}>
                <Button color="secondary" size="sm" type="button"
                  onClick={() => descargarZpl(zplFallido.zpl, `etiqueta_${aImprimir.idEtiqueta}.zpl`)}>
                  <span className="fa-solid fa-download"></span> Descargar ZPL
                </Button>
              </div>
            </Alert>
          }
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" type="button" onClick={() => setAImprimir(null)}>Cerrar</Button>
          <Button color="success" type="button" onClick={imprimir} disabled={!(parseInt(copiasImprimir, 10) >= 1)}>
            <span className="fa-solid fa-print"></span> Imprimir
          </Button>
        </ModalFooter>
      </Modal>

      <Modal isOpen={aEliminar !== null} toggle={() => setAEliminar(null)}>
        <ModalHeader>Eliminar etiqueta.</ModalHeader>
        <ModalBody>
          ¿Realmente deseas eliminar la etiqueta de {aEliminar?.nombreProducto}, lote {aEliminar?.lote}?
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" type="button" onClick={() => setAEliminar(null)}>No</Button>
          <Button color="success" type="button" onClick={eliminar}>Si</Button>
        </ModalFooter>
      </Modal>

      <Catalogo
        isOpen={modalCatalogo}
        toggle={() => setModalCatalogo(false)}
        productos={productos}
        recargar={getProductos}
      />

      <Modal isOpen={modalProcesando} size="sm" backdrop="static">
        <ModalBody>
          <p style={{ textAlign: 'center' }}>
            <img src={loader} width="50%" height="100%" alt="Procesando" />
          </p>
        </ModalBody>
      </Modal>
    </>
  );
}

export default NuevaEtiqueta;
