import { folder_user_img, HelpStorage, } from 'type'
import { Usecontext } from 'Component2/CreateContext'
import MyNavBar from 'Component2/MyNavBar'
import * as cog from 'amazon-cognito-identity-js'
import React, { ChangeEvent, useEffect } from 'react'
import {GetObjectCommand, PutObjectAclCommand, PutObjectCommand} from '@aws-sdk/client-s3'
import { useSearchParams } from 'react-router-dom'
import './Setting.css'
export default function Setting() {
  const {User,UseUser,ss3,cu,getSes} = Usecontext()
  const [param,UseSearchParams] = useSearchParams(new URLSearchParams())
  const handleUpload = async (e:ChangeEvent<HTMLInputElement>)=>{
    let v = e.target.files?.[0]
    console.log("handleUpload",v)
    if (!v) return;
    try{
    User.picture = URL.createObjectURL(v)
    UseUser({...User})
    const arrayBuffer =  await v.arrayBuffer();
    const com1 = new PutObjectCommand({Bucket:'friend-chat',Key:`${folder_user_img}/${v.name}`,ContentType:v.type,Body:new Uint8Array(arrayBuffer)})
    ss3.current.send(com1);
    cu.current.updateAttributes([new cog.CognitoUserAttribute({Name:"custom:picture",Value:v.name})],(err,result)=>{
      if(err)
         console.log("up attribute picture error",err.message,err?.name)
      getSes().then((v)=>
        HelpStorage.setItem(param.get('name'),JSON.stringify(v))
      )
    })

    }catch(e){
      console.log(e.message,e?.code,e?.statusCode)
    }
  }

  return (
    <div style={{height:'100vh',position:'relative'}}>
        <MyNavBar/> 
        <div style={{marginLeft:'auto',cursor:'pointer',marginRight:'auto',width:'max-content',border:'0px solid black'}}>
        <label style={{position:'relative'}} >
            <span  style={{position:'absolute',right:'0',bottom:'-0.5em',background:'white',borderRadius:'50%'}}> <i className="bi bi-pencil"></i></span>
            <span style={{display:'flex',lineHeight:0}}>{User?.picture?<img style={{borderRadius:'50%',height:'7em',width:'7em',objectFit:'cover'}}  src={User.picture}/>:<i  style={{fontSize:'6em'}} className="bi bi-person-circle"></i>}</span>
            <input
            type="file"
            accept="image/*"
            hidden
            onChange={e=>handleUpload(e)}
            />
        </label>
        </div>
      {/* <div className="par" >
        <div className="item">fsdf</div>
        <div className="item" >fsdff</div>
      </div> */}

    </div>
  )
}
