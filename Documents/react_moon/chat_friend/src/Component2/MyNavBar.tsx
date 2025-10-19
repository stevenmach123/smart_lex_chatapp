import React from 'react'
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import { Link } from 'react-router-dom';
export function MyNavBar1() {
  return (
    <div>
       <Navbar expand="lg" className="navi-board">
       <Container>
       <Nav className="me-auto">
            <Link className="txt"style={{color:'white'}} to="../"><i className="bi bi-arrow-left"></i></Link>
        </Nav>
        </Container>
       </Navbar>

    </div>
  )
}

