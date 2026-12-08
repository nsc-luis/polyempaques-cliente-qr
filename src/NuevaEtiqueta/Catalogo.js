import {
  Form, Row, Col, Modal, ModalFooter, Alert, Button, Table, ModalBody, ModalHeader
} from 'reactstrap';
import React, { useState } from 'react';
import axios from 'axios';
import CampoFormulario from './CampoFormulario';
import { camposProducto, validar } from './validaciones';
import { hostapi, normalizarValor } from './config';

const productoVacio = {
  idProductoCatalogo: 0,
  nombreProducto: '', color: '', codigoProducto: '', modelo: '',
  contenidoCantidad: '', contenidoUnidad: '', pesoBrutoKg: '', volumenM3: '', ean13: '',
};

// Catálogo de productos: alta, edición y baja.
// Recibe la lista ya cargada y avisa al padre para que la recargue.
function Catalogo({ isOpen, toggle, productos, recargar }) {
  const [formAbierto, setFormAbierto] = useState(false);
  const [current, setCurrent] = useState(productoVacio);
  const [errores, setErrores] = useState({});
  const [aEliminar, setAEliminar] = useState(null);

  const abrirForm = (producto) => {
    setCurrent(producto ? { ...producto } : productoVacio);
    setErrores({});
    setFormAbierto(true);
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    const campo = camposProducto.find(c => c.name === name);
    setCurrent({ ...current, [name]: normalizarValor(campo, value) });
  };

  const guardar = (e) => {
    e.preventDefault();
    const errs = validar(current, camposProducto);
    setErrores(errs);
    if (Object.keys(errs).length > 0) return;

    const datos = {
      ...current,
      contenidoCantidad: Number(current.contenidoCantidad),
      pesoBrutoKg: Number(current.pesoBrutoKg),
      volumenM3: Number(current.volumenM3),
    };
    const peticion = current.idProductoCatalogo === 0
      ? axios.post(`${hostapi}/api/ProductoCatalogo`, datos)
      : axios.put(`${hostapi}/api/ProductoCatalogo`, datos);
    peticion
      .then(res => {
        if (res.data.status !== 'success') {
          alert(res.data.mensaje);
          return;
        }
        setFormAbierto(false);
        recargar();
      })
      .catch(err => alert(`Error:\n${err}`));
  };

  const eliminar = () => {
    axios.delete(`${hostapi}/api/ProductoCatalogo/${aEliminar.idProductoCatalogo}`)
      .then(res => {
        if (res.data.status !== 'success') alert(res.data.mensaje);
        recargar();
      })
      .catch(err => alert(`Error:\n${err}`));
    setAEliminar(null);
  };

  return (
    <>
      <Modal isOpen={isOpen} toggle={toggle} size="xl" backdrop="static">
        <ModalHeader toggle={toggle}>Catálogo de productos</ModalHeader>
        <ModalBody>
          <Row>
            <Col style={{ textAlign: 'right' }}>
              <Button color="primary" type="button" onClick={() => abrirForm(null)}>
                <span className="fa-solid fa-plus"></span> Agregar producto
              </Button>
            </Col>
          </Row>
          <Table striped size="sm" style={{ marginTop: 10 }}>
            <thead>
              <tr>
                <th>Nombre del producto</th>
                <th>Color</th>
                <th>Código</th>
                <th>Modelo</th>
                <th>Contenido</th>
                <th>Peso bruto (kg)</th>
                <th>Volumen (m³)</th>
                <th>EAN-13</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {productos.map(p => (
                <tr key={p.idProductoCatalogo}>
                  <td style={{ textAlign: 'left' }}>{p.nombreProducto}</td>
                  <td>{p.color}</td>
                  <td>{p.codigoProducto}</td>
                  <td>{p.modelo}</td>
                  <td>{p.contenidoCantidad} {p.contenidoUnidad}</td>
                  <td>{p.pesoBrutoKg}</td>
                  <td>{p.volumenM3}</td>
                  <td>{p.ean13}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <Button color="primary" size="sm" type="button" onClick={() => abrirForm(p)}>
                      <span className="fa-solid fa-pencil"></span>
                    </Button>
                    <Button color="danger" size="sm" type="button" onClick={() => setAEliminar(p)}>
                      <span className="fa-solid fa-xmark"></span>
                    </Button>
                  </td>
                </tr>
              ))}
              {productos.length === 0 &&
                <tr><td colSpan="9">Aún no hay productos en el catálogo.</td></tr>
              }
            </tbody>
          </Table>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" type="button" onClick={toggle}>
            <span className="fa-solid fa-xmark"></span> Cerrar
          </Button>
        </ModalFooter>
      </Modal>

      <Modal isOpen={formAbierto} toggle={() => setFormAbierto(false)} backdrop="static">
        <Form onSubmit={guardar}>
          <ModalHeader toggle={() => setFormAbierto(false)}>
            {current.idProductoCatalogo === 0 ? 'Nuevo producto.' : 'Editar producto.'}
          </ModalHeader>
          <ModalBody>
            <Alert color="warning"><h5>Los campos marcados con * son requeridos.</h5></Alert>
            {camposProducto.map(campo => (
              <CampoFormulario
                key={campo.name}
                campo={campo}
                valor={current[campo.name]}
                onChange={onChange}
                error={errores[campo.name]}
              />
            ))}
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" type="button" onClick={() => setFormAbierto(false)}>
              <span className="fa-solid fa-xmark"></span> Cerrar
            </Button>
            <Button color="success" type="submit">
              <span className="fa-regular fa-save"></span> Guardar
            </Button>
          </ModalFooter>
        </Form>
      </Modal>

      <Modal isOpen={aEliminar !== null} toggle={() => setAEliminar(null)}>
        <ModalHeader>Eliminar producto.</ModalHeader>
        <ModalBody>
          ¿Realmente deseas eliminar del catálogo el producto: {aEliminar?.nombreProducto}?
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" type="button" onClick={() => setAEliminar(null)}>No</Button>
          <Button color="success" type="button" onClick={eliminar}>Si</Button>
        </ModalFooter>
      </Modal>
    </>
  );
}

export default Catalogo;
