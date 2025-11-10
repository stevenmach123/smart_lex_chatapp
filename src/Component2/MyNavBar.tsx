import React from 'react'
import Navbar from 'react-bootstrap/Navbar';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav'
import NavDropdown from 'react-bootstrap/NavDropdown';
import { Link,useNavigate } from 'react-router-dom';

export default function MyNavBar() {
  const navi = useNavigate()
  return (
   
       <Navbar expand="sm" className="navi-board"> 
            <Container>
            <Navbar.Collapse id="basic-navbar-nav"> 
            <Nav className="navs">
              <a onClick={()=>navi(-1)} className="no_link_effect"><i className="bi bi-arrow-left"></i></a>
            </Nav>
            </Navbar.Collapse>
            </Container>
        </Navbar>
    
  )
}
