import './App.css';
import logo from './assets/logo.png'
import {
  Container, Nav, NavItem, NavLink, Row, Col
} from 'reactstrap';
import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import QRRapido from './QRRapido';
import CargaDeExcel from './CargaDeExcel';
import NuevaEtiqueta from './NuevaEtiqueta';

function App() {

  // Pestaña activa: 'qr', 'excel' o 'nuevaEtiqueta'
  const [tab, setTab] = useState('excel');

  return (
    <div className="App">
      <Container>
        <Row>
          <Col xs="12">
            <p style={{ textAlign: "left" }}><img src={logo} width={'20%'} height={'20%'} alt="Polyempaques" /></p>
          </Col>
        </Row>
        <Row>
          <Col xs="12">
            <Nav tabs>
              <NavItem>
                <NavLink
                  active={tab === 'qr'}
                  onClick={() => setTab('qr')}
                >
                  QR rapido
                </NavLink>
              </NavItem>
              <NavItem>
                <NavLink
                  active={tab === 'excel'}
                  onClick={() => setTab('excel')}
                >
                  Carga desde Excel
                </NavLink>
              </NavItem>
              <NavItem>
                <NavLink
                  active={tab === 'nuevaEtiqueta'}
                  onClick={() => setTab('nuevaEtiqueta')}
                >
                  Nueva etiqueta
                </NavLink>
              </NavItem>
            </Nav>
          </Col>
        </Row>
        {tab === 'qr' &&
          <QRRapido />
        }
        {tab === 'excel' &&
          <CargaDeExcel />
        }
        {tab === 'nuevaEtiqueta' &&
          <NuevaEtiqueta />
        }
      </Container>
    </div>
  );
}

export default App;
