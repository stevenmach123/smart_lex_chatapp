import React from 'react'
import Navbar from 'react-bootstrap/Navbar';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav'
import NavDropdown from 'react-bootstrap/NavDropdown';
import { Link } from 'react-router-dom';
export default function MyNavBar() {
  return (
   
       <Navbar expand="sm" className="navi-board"> 
            <Container>
            <Navbar.Collapse id="basic-navbar-nav"> 
            <Nav className="navs">
                <Link className="no_link_effect" to="../"><a><i className="bi bi-arrow-left"></i></a></Link>
            </Nav>
            </Navbar.Collapse>
            </Container>
        </Navbar>
    
  )
}
