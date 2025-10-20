import { UserType } from '@aws-sdk/client-cognito-identity-provider'
import { Usecontext } from 'Component2/CreateContext'
import React, { useEffect, useRef, useState } from 'react'
import { cip, cup, ListUsersF, userpoolid } from 'type'
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropDown from 'react-bootstrap/NavDropdown';
import { UserProp, wsUrl } from 'type2'
import { Link } from 'react-router-dom';





export default function Mypage() {
  const {usernameref,SignOut,UseListUsers,ListUsers,User,UseReload,searchparam,UseSearchParams} = Usecontext()
  useEffect(()=>{
    ListUsersF().then(ts=>{
      const users:UserProp[] = ts.Users.map(u=>{
        const ob:UserProp = {Username:'',sub:''}
        ob.Username  = u.Username
        ob.email= u.Attributes.find(x=>x.Name=='email').Value
        ob.firstname = u.Attributes.find(x=>x.Name=='name').Value
        ob.lastname = u.Attributes.find(x=>x.Name=='custom:hello').Value
        ob.sub = u.Attributes.find(x=>x.Name=='sub').Value
        ob.picture = u.Attributes.find(x=>x.Name=='custom:picture')?.Value
        ob.gender = u.Attributes.find(x=>x.Name=='gender')?.Value
        return ob
      })
      console.log('ListUsers',users)
      UseListUsers(users)
    }).catch(e=>console.log("list user err",e.message))
   
  },[])
  
  return (
    <div className='flex_expand'>
       <Navbar expand="sm" className="navi-board">
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
            <Nav className="ms-auto navs">
              <span className='center1'><Link to="." className="txt" style={{color:'black'}}>{`${User?.firstname} ${User?.lastname}`}</Link></span>
              <NavDropDown align="end"  title={<span style={{fontSize:'1.5em'}}><i className="bi bi-person-circle"></i></span>} >
                <NavDropDown.Item onClick={SignOut}>Sign out</NavDropDown.Item>
                <NavDropDown.Item >Settings</NavDropDown.Item>
              </NavDropDown>
            </Nav> 
       </Navbar>
    
      <button onClick={e=>{searchparam.set("kios","k");
        let new_param = new URLSearchParams(searchparam)
        UseSearchParams(new_param)
      }}>Reload</button>  
        <div  className="grid_self" style={{height:'fit-content'}}>{
          ListUsers?.map((u,i)=><Link key={i} to={`/mychat/?${searchparam}`} state={{user:u}} className="display_grid2 no_link_effect">
            <span style={{fontSize:'2em'}}><i className="bi bi-person-circle"></i></span>
            <div className='center1'>{`${u.firstname} ${u.lastname}`}</div>
            <div className='center1'>a</div>
          </Link>)
        }</div>
       
    </div>
  )
}
