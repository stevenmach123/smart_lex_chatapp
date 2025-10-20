import React, { Dispatch,SetStateAction,createContext, MutableRefObject, RefObject, useContext, useEffect, useRef, useState } from 'react'
import { cip, cup,identityPoolId, UserF, userpoolid, HelpStorage, Hasy, RestoreSession } from 'type';
import * as cog from 'amazon-cognito-identity-js'
import { SetURLSearchParams, useNavigate, useSearchParams} from 'react-router-dom';
import { CognitoIdentityCredentialProvider, fromCognitoIdentityPool } from '@aws-sdk/credential-provider-cognito-identity';
import { UserType } from '@aws-sdk/client-cognito-identity-provider';
import { UserProp, wsUrl } from 'type2';

import {ApiGatewayManagementApi} from '@aws-sdk/client-apigatewaymanagementapi'
import {DynamoDB} from '@aws-sdk/client-dynamodb'
import {DynamoDBDocument} from '@aws-sdk/lib-dynamodb'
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
  
  cu ?:MutableRefObject<cog.CognitoUser>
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
        console.log("credential",credentiale.current)
        let dbb = new DynamoDB({region:'us-east-1',credentials:credentiale.current})
        db.current = DynamoDBDocument.from(dbb)
        const ob:UserProp = {Username:'',sub:''}
        ob.email = ses.getIdToken().payload.email
        ob.firstname = ses.getIdToken().payload.name
        ob.lastname  =ses.getIdToken().payload['custom:hello']
        ob.sub = ses.getIdToken().payload.sub
        ob.Username =  ses.getAccessToken().payload['username']
        ob.picture  = ses.getIdToken().payload['custom:picture']
        ob.gender =  ses.getIdToken().payload['gender']
        ob.sub = ses.getAccessToken().payload['sub']
        UseUser(ob)
      
        if(!Socket)
            UseSocket(new WebSocket(wsUrl))
        resolve('')
        console.log("hi")
      }catch(e){
        reject(`my user err,${e.message} ${e.name}`) 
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
    <v.Provider value={{usernameref,SignOut,GenerateCredential,credentiale,ListUsers,UseListUsers,User,UseUser,UseReload,UseSocket,searchparam,UseSearchParams,db, Socket,cu}}>
      {children}
    </v.Provider>
  )
}


