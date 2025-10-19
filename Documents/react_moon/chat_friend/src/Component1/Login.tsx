import React, { Component, FormEvent, useRef,useEffect, useState } from 'react'
import Form from 'react-bootstrap/Form'
import Button from 'react-bootstrap/Button'
import { CognitoUser, AuthenticationDetails, CognitoIdToken, CognitoAccessToken } from "amazon-cognito-identity-js";
import { Link, useLoaderData, useLocation, useNavigate, } from 'react-router-dom';
import {  Hasy, HelpStorage, Signin1 } from 'type';
import { Usecontext } from 'Component2/CreateContext';
import { missingInfoProp } from 'type2';
import MissingInfo from 'Component2/MissingInfo';
import { cip, cup } from 'type';
import * as cog from 'amazon-cognito-identity-js'
export default  function Login():JSX.Element{
    const [reload,usereload] = useState<number>(1);
    const user = useRef<HTMLInputElement>(null)
    const pass = useRef<HTMLInputElement>(null)
    const navi  = useNavigate()
    const location = useLocation()
    const inforef = useRef<missingInfoProp[]>([])
    const {usernameref,user_id_ref,GenerateCredential,searchparam,UseSearchParams} = Usecontext()
    useEffect(()=>{
        if(location.state){
            inforef.current = [location.state.info]  
        }
        console.log("location",location.state)
        usereload(n=>n+1)
    },[location.state])
    useEffect(()=>{
    },[])

    const Sub =  async(e:FormEvent<HTMLFormElement>)=>{
        e.preventDefault();
        try{
        // let v = new Promise<any>(async (resolve,reject)=>{
        //     throw 'oh no'
        // })
        // await v
        const username = user.current?.value
        const password= pass.current?.value;
        const myuser =await Signin1({username,password},{navi}) //cog.CognitoUserSession
        console.log("login myuser",myuser)
        let searchp = new URLSearchParams()
        console.log("searchp")
        searchp.set("name",myuser.getAccessToken()?.payload?.username)
        
        console.log("after searchparam")
        usernameref.current =myuser.getAccessToken()?.payload?.username
        HelpStorage.setItem(Hasy(usernameref.current),JSON.stringify(myuser))
        navi(`/mypage?${searchp.toString()}`)
        }catch(e){
            console.log("signin err",e)
            inforef.current = [{ttype:'error',text:JSON.stringify(e)}]
           
        }
        usereload(n=>n+1)
        
    }
    return (<div className="middle" style={{height:'100vh'}}>
        
        <Form onSubmit={Sub}>
        <   MissingInfo se={{x:1}} arr={inforef.current}></MissingInfo>
            <Form.Group  className="mb-1">
                <Form.Label>Username/Email</Form.Label>
                <Form.Control ref={user} name="user" placeholder='enter' className="w-30"  required/>
            </Form.Group>
            <Form.Group className="mb-1">
                <Form.Label>Password</Form.Label>
                <Form.Control ref={pass} name="pass"  placeholder='enter'  className="w-30" required/>
            </Form.Group>
            <div style={{textAlign:"center",font:"2em"}}>
                <Button type='submit'  variant="primary">Submit</Button>
                <Link to="/signup" ><p style={{textDecoration:'underline solid 1px black',color:"black"}}  >SignUp</p></Link>
            </div>
            <Link  to={"/email_confirm"}><p style={{textDecoration:'underline solid 1px black',color:"black"}} >Forget password</p></Link>
        </Form>
       
    </div> 
    )
}


