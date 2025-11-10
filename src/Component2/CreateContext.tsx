import React, { Dispatch,SetStateAction,createContext, MutableRefObject, RefObject, useContext, useEffect, useRef, useState } from 'react'
import { cip, cup,identityPoolId, UserF, userpoolid, HelpStorage, Hasy, RestoreSession, credential1, folder_user_img } from 'type';
import * as cog from 'amazon-cognito-identity-js'
import { SetURLSearchParams, useNavigate, useSearchParams} from 'react-router-dom';
import { CognitoIdentityCredentialProvider, fromCognitoIdentityPool } from '@aws-sdk/credential-provider-cognito-identity';
import { UserType } from '@aws-sdk/client-cognito-identity-provider';
import { UserProp, wsUrl } from 'type2';

import {ApiGatewayManagementApi} from '@aws-sdk/client-apigatewaymanagementapi'
import {DynamoDB} from '@aws-sdk/client-dynamodb'
import {DynamoDBDocument} from '@aws-sdk/lib-dynamodb'
import {GetObjectCommand, S3, S3Client} from '@aws-sdk/client-s3'
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"; 
type contextProp  = {
  usernameref?:MutableRefObject<string>,
  SignOut?:()=>void,
  user_id_ref?:MutableRefObject<cog.CognitoUserSession>,
  GenerateCredential?: (a:cog.CognitoUserSession)=>void,
  credentiale?: {},
  UseListUsers?:Dispatch<SetStateAction<UserProp[]>>
  ListUsers?:UserProp[],
  UseUser?:any,
  User?:UserProp,
  UseReload?:Dispatch<SetStateAction<number>>,
  //socket?:MutableRefObject<WebSocket>
  UseSocket?:Dispatch<SetStateAction<WebSocket|null>>
  searchparam?: URLSearchParams,
  UseSearchParams?:SetURLSearchParams,
  db?:MutableRefObject<DynamoDBDocument>,
  Socket?:WebSocket,
  ss3 ?:MutableRefObject<S3Client>,
  cu ?:MutableRefObject<cog.CognitoUser>,
  getSes?:()=>Promise<cog.CognitoUserSession|null>
}

const v = createContext<contextProp>({})

export const Usecontext = ()=> useContext(v);
export default function CreateContext({children}:{children:React.ReactNode}) {
  const usernameref = useRef<string>('')
  const [searchparam,UseSearchParams] = useSearchParams(new URLSearchParams())

  const credentiale = useRef<CognitoIdentityCredentialProvider|null>(null)
  let dbb = new DynamoDB({region:'us-east-1'})
  const db = useRef<DynamoDBDocument>(DynamoDBDocument.from(dbb))
  const [ListUsers,UseListUsers]= useState<UserProp[]>([])
  const [User,UseUser] = useState<UserProp>(null)
  const navi = useNavigate()
  const [Reload,UseReload]= useState<number>(1)
  const [Socket,UseSocket] = useState<WebSocket|null>()
  const cu  = useRef<cog.CognitoUser>()
  const web_status = useRef<"on"|"off">('off')
  const ss3 = useRef<S3Client>(new S3Client())
  const getSes2 = ()=>{
    console.log("cu2",cu)
    return cu.current?.getSignInUserSession()
  }
  const getSes = ():Promise<cog.CognitoUserSession|null>=>{
    return new Promise<cog.CognitoUserSession>((resolve,reject)=>{
      if(!cu.current)
        resolve(null)
      cu.current.getSession((er,val)=>{
          if(er)
              reject(`err ses ${er.message}`)
          resolve(val)
      }) })
  }
 
  useEffect(()=>{
    console.log("createContext","searchparam",searchparam)
  },[searchparam])
  useEffect(()=>{
      if(!Socket)
        return 
      console.log('socket on',Socket)
      Socket.onopen = (event) => {
        console.log('WebSocket connection established');
        let d= {action:'setName',Username:User.Username,sub:User.sub,firstname:User.firstname,lastname:User.lastname,}
        Socket.send(JSON.stringify(d))
      }
      Socket.onmessage = (event)=>{
        console.log("on mes",event.data)
      }
      Socket.onclose = (event)=>{
        console.log("close mes",event.reason)
      
        if(web_status.current =='on')
            setTimeout(()=>UseSocket(new WebSocket(wsUrl)),3000)
      }
      return ()=>{
        console.log("socket destroy")
      }
  },[Socket])
  useEffect(()=>{
    let name:string  =searchparam.get('name') 
    console.log("start ref3",getSes2())
    cu.current =RestoreSession(name)
    if( !searchparam.get('name'))
      return 
    let aa = new Promise<any>(async (resolve,reject)=>{
      try{
        let ses = await getSes()
        web_status.current ='on'
        await GenerateCredential(ses)
        console.log("credential",await credentiale.current())
        let dbb = new DynamoDB({region:'us-east-1',credentials:credentiale.current})
        db.current = DynamoDBDocument.from(dbb)
        ss3.current = new S3Client({region:'us-east-1',credentials:credentiale.current}) 
        const ob:UserProp = {Username:'',sub:''}
        ob.email = ses.getIdToken().payload.email
        ob.firstname = ses.getIdToken().payload.name
        ob.lastname  =ses.getIdToken().payload['custom:hello']
        ob.sub = ses.getIdToken().payload.sub
        ob.Username =  ses.getAccessToken().payload['username']   
        ob.gender =  ses.getIdToken().payload['gender']
        ob.sub = ses.getAccessToken().payload['sub']
        const picture   = ses.getIdToken().payload['custom:picture']
        const com1 = new GetObjectCommand({Bucket:'friend-chat',Key:`${folder_user_img}/${picture}`})
        ob.picture = picture?  await getSignedUrl(ss3.current, com1, { expiresIn: 60*60*24 }).catch(e=>''):''
        console.log("User pic",ob.picture)
        UseUser(ob)
        if(!Socket)
            UseSocket(new WebSocket(wsUrl))
        resolve('')
        console.log("hi")
      }catch(e){
        resolve(`my user err,${e.message} ${e.name}`) 
      }
    })
    aa.then()
    
    
   },[searchparam.get('name')])

  const GenerateCredential = async (ses:cog.CognitoUserSession)=>{
     console.log('ses',ses)
     const credentials = fromCognitoIdentityPool({
      identityPoolId: identityPoolId,
      logins: {
        [`cognito-idp.us-east-1.amazonaws.com/${userpoolid}`]: ses.getIdToken().getJwtToken(),
      },clientConfig:{region: 'us-east-1'}
    }) 
    credentiale.current  =credentials
  
  }
  

  const SignOut =()=>{
    navi('/signin')
    cu.current?.signOut()
    searchparam.delete("name")
    web_status.current ='off'
    if(Socket ){
      Socket.close()
    }
    UseSocket(null)
   
  }
  return (
    <v.Provider value={{getSes,usernameref,SignOut,GenerateCredential,credentiale,ListUsers,UseListUsers,User,UseUser,UseReload,UseSocket,searchparam,UseSearchParams,db, Socket,cu,ss3}}>
      {children}
    </v.Provider>
  )
}


