import { UserType } from '@aws-sdk/client-cognito-identity-provider'
import { Usecontext } from 'Component2/CreateContext'
import React, { useEffect, useRef, useState } from 'react'
import { cip, cup, folder_user_img, ListUsersF, userpoolid } from 'type'
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropDown from 'react-bootstrap/NavDropdown';
import { UserProp, wsUrl } from 'type2'
import { Link } from 'react-router-dom';
import {GetObjectCommand, S3, S3Client} from '@aws-sdk/client-s3'
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"; 




export default function Mypage() {
  const {usernameref,SignOut,UseListUsers,ListUsers,User,UseReload,searchparam,UseSearchParams,ss3} = Usecontext()
  const [UrlMap,UseUrlMap] = useState<{[key:string]:string}>({}) 
  useEffect(()=>{
    ListUsersF().then(ts=>{
      const str_ar:Promise<any>[] =[] 
      const users:UserProp[] = ts.Users.map(u=>{
        const ob:UserProp = {Username:'',sub:''}
        ob.Username  = u.Username
        ob.email= u.Attributes.find(x=>x.Name=='email').Value
        ob.firstname = u.Attributes.find(x=>x.Name=='name').Value
        ob.lastname = u.Attributes.find(x=>x.Name=='custom:hello').Value
        ob.sub = u.Attributes.find(x=>x.Name=='sub').Value
        ob.picture = u.Attributes.find(x=>x.Name=='custom:picture')?.Value
        ob.gender = u.Attributes.find(x=>x.Name=='gender')?.Value
        str_ar.push(new Promise(async (resolve,reject)=>{
          if(!ob?.picture ){
            UrlMap[ob?.sub] = ''
            return resolve('')
          }
          const com1 = new GetObjectCommand({Bucket:'friend-chat',Key:`${folder_user_img}/${ob?.picture}`})
          const url =  await getSignedUrl(ss3.current, com1, { expiresIn: 60*60*24 }).catch(e=>{console.log("mypage sign",e.message) ;return ''})
          UrlMap[ob?.sub] = url
          resolve('')
        }));
        return ob
      })
      console.log('ListUsers',users)
      Promise.all(str_ar).then((v)=>UseUrlMap({...UrlMap}))
      UseListUsers(users)
    }).catch(e=>console.log("list user err",e.message))
   
  },[User])

  const isPicture =(u:UserProp)=>{
    if(u?.sub != User?.sub){
        if(u.picture){
          return u?.picture
        }
        else 
          return null
    }
    else{
        if(User.picture)
          return User.picture
        else 
          return null
    }
  } 
  return (
    <div className='flex_expand'>
       <Navbar className="navi-board">
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
            <Nav className="ms-auto navs">
              <span className='center1'><Link to="." className="txt" style={{color:'black'}}>{`${User?.firstname} ${User?.lastname}`}</Link></span>
              <NavDropDown align="end"  title={<span>{User?.picture?<img style={{borderRadius:'50%',height:'1.5em',width:'1.5em',objectFit:'cover'}} src={User?.picture}></img> :<i style={{fontSize:'1.5em'}} className="bi bi-person-circle"></i>}</span>} >
                <NavDropDown.Item onClick={SignOut}>Sign out</NavDropDown.Item>
                <NavDropDown.Item className='no_link_effect'><Link className='no_link_effect' to={`/setting?${searchparam}`}>Setting</Link></NavDropDown.Item>
              </NavDropDown>
            </Nav> 
       </Navbar>
    
      {/* <button onClick={e=>{searchparam.set("kios","k");
        let new_param = new URLSearchParams(searchparam)
        UseSearchParams(new_param)
      }}>Reload</button>   */}
        <div  className="grid_self" style={{height:'fit-content'}}>{
          ListUsers?.map((u,i)=><Link key={i} to={`/mychat/?${searchparam}`} state={{user:u}} className="display_grid2 no_link_effect">
            <div style={{display:'flex',width:isPicture(u)&&'2em',height:isPicture(u)&&'2em',margin:isPicture(u)&&'0.35em 0',fontSize:!isPicture(u)&&'2em',overflow:isPicture(u)&&'hidden',borderRadius:'50%'}}>{isPicture(u)?<img src={UrlMap[u.sub]?UrlMap[u.sub]:''}></img>:<i className="bi bi-person-circle"></i>}</div>
            <div className='center1'>{`${u.firstname} ${u.lastname}`}</div>
            <div style={{border:'0px solid red',paddingRight:'0.3em'}} className='center1'><span style={{float:'right'}}>+</span></div>
          </Link>)
        }</div>
       
    </div>
  )
}
