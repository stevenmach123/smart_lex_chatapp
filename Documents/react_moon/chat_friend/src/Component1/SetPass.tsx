import * as cog from 'amazon-cognito-identity-js'
import { Usecontext } from 'Component2/CreateContext'
import MissingInfo from 'Component2/MissingInfo'
import { MyNavBar1 } from 'Component2/MyNavBar'
import React, { FormEvent, useEffect, useRef, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { cup } from 'type'
import './SetPass.css'
import { missingInfoProp, pass_regrex } from 'type2'
import Confirm from './Confirm'


export default function SetPass() {
  const v=  useLocation()
  const inforef = useRef<missingInfoProp[]>([])
  const {UseReload}  =Usecontext()
  const [pop,UsePop] = useState<boolean>(true)
  const pass  = useRef<HTMLInputElement>(null)
  const pass2 =useRef<HTMLInputElement>(null) 
  const Submit = async (e:FormEvent<HTMLFormElement>)=>{
    const  fr  = new FormData(e.currentTarget)
    inforef.current  =[]
    try{
        if(pass_regrex.test(pass.current.value))
            inforef.current.push({text:'password need include at least 1 char and 1 number',ttype:'error'})
        if(pass.current.value.length <6)
            inforef.current.push({text:'password minimum is 6 letter',ttype:'error'})
        if(pass.current.value != pass2.current.value)
            inforef.current.push({text:'Re-enter password is not same',ttype:'error'})
        if(!inforef.current.length){
            const cu = new cog.CognitoUser({Username:v.state?.Username,Pool:cup})
            cu.forgotPassword({onSuccess:()=>{
                console.log('SetPass success')
                UsePop(true) 
            }, 
            onFailure:()=>{throw 'Error forgot password'}
            })
            
        }
    }catch(e){
        inforef.current.push({ttype:'error',text:JSON.stringify(e)}) 
    }
    UseReload(x=>x+1)
    }
  useEffect(()=>{
    console.log('SetPass state v',v.state)
  },[v.state])
  return (<div  style={{height:'100vh',position:'relative'}}><MyNavBar1/>
    {
    v.state?.Username && !v.state?.Success?(<>
        {pop?<div className='popup'>
            <button type="button" onClick={e=>UsePop(false)} className="btn-close no_button edge_left" aria-label="Close"/>
            <Confirm context='pass' passk={{password:pass.current.value,Username:v.state?.Username}}/>
        </div>:<></> }
        <div className='middle2'>
        < MissingInfo se={{x:1}} arr={inforef.current}></MissingInfo>
            <div className="form-group">    
            <label>Enter Password:</label> 
            <input  placeholder="Email" ref={pass} name="pass"  className="form-control" required/>
            <button type="submit" className="btn btn-primary">Enter</button>
            </div>
            <div className="form-group">   
            <label>Re-enter Password:</label> 
            <input  placeholder="Email" ref={pass2}  name="pass2"  className="form-control" required/>
            <button type="submit" className="btn btn-primary">Enter</button>
            </div>
        </div>
    </>): v.state?.Username && v.state?.Success?(<>
        <div className='middle2'>
            <li><span style={{color:'green',position:'relative',left:'-0.3em',fontWeight:'600'}}>Password is successful changed, your USERNAME: <span style={{color:'black'}}>{v.state?.Username}</span></span></li>
        </div>
    </>):
    <Navigate to={'../'}/>
  }</div>)
}
