import * as cog from 'amazon-cognito-identity-js'
import {SES} from '@aws-sdk/client-ses'
import { AuthFlowType, CognitoIdentityProvider, UserType } from '@aws-sdk/client-cognito-identity-provider';
import {CognitoIdentity, CognitoIdentityClient} from '@aws-sdk/client-cognito-identity'
import { fromCognitoIdentityPool} from '@aws-sdk/credential-provider-cognito-identity'
import { useNavigate } from "react-router-dom";
import { signInProp, signUpProp } from './type2';


export const userpoolid = "us-east-1_j5uLFDn7I"
export const clientid = "5f3o5e6rnj4nv6gaphobdb91ji"
export const  identityPoolId = "us-east-1:cc273fe8-c7a9-484f-af95-6b87fde69ea2"
export const cup = new cog.CognitoUserPool({
    UserPoolId: userpoolid,
    ClientId: clientid,
    
  });

  
const credential1 = fromCognitoIdentityPool({client: new CognitoIdentity({region:'us-east-1'}),identityPoolId})

export const cip = new CognitoIdentityProvider({credentials:credential1,region:'us-east-1'})   
export const ses  = new SES({credentials:credential1,region:'us-east-1'})

export const Signup1 = (body:{[key:string]:any},{navi,usernameref}:signUpProp):Promise<cog.ISignUpResult>=>{
    const  {email,gender,username,password,firstname,lastname} = body

    const atr = [new cog.CognitoUserAttribute({Name:"name",Value:firstname}), 
        new cog.CognitoUserAttribute({Name:"custom:hello",Value:lastname}),
        new cog.CognitoUserAttribute({Name:"gender",Value:gender}),
        new cog.CognitoUserAttribute({Name:"email",Value:email}),
    ] 
    
    return new Promise((resolve,reject)=>{
        cup.signUp(username,password,atr,[],(err,result)=>{
        if(err){
            reject(err.message)
        }
        if(result && !result.userConfirmed){
            usernameref.current = result.user.getUsername()
            console.log("signup1",result.user)
            navi('/confirm')
        }
        console.log("Signup1",result); resolve(result)
    }) })
}
export const Signin1 = async (body:{[key:string]:any},{navi}:signInProp):Promise<cog.CognitoUserSession>=>{
    
    const {username,password}  =body
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;  
    let myusername:string='' ;           
    let myemail:string =''   
    let aduser2:UserType;
    if(emailRegex.test(username)){
        const users = await cip.listUsers({UserPoolId:userpoolid})
        aduser2 = users.Users.find(u=>{
            if(u.Attributes.find(x=>x.Name =='email' && x.Value == username))
                return true
        })
        console.log(aduser2)
        if(aduser2)
            myusername = aduser2.Username
        else 
            throw "Incorrrect password or username."
    }
    else {
        myusername =username
    } 
    const cu = new cog.CognitoUser({
        Username:myusername,
        Pool: cup
      })
     
    let detail = new cog.AuthenticationDetails({Username:myusername,Password:password})
    return new Promise<cog.CognitoUserSession>((resolve,reject)=> {cu.authenticateUser(detail,{
        onSuccess: (result) => {
            console.log('success')
            return  resolve(result)
        },
        onFailure: async (err) => {
            console.log("mesage err",err)
            if((err.message as string).indexOf("Incorrect") >=0){
                return reject("Incorrrect password or username") // no return, will continue down, then bad username hit adminGetUser(), go up here again, but nothing handle
                //throw "incorrrect password or username.." // only error happen in this promise or callback. No go outside callback/promise scope 
            }
          
                let aduser;     
                if(emailRegex.test(username)){
                    aduser = aduser2
                }
                else{
            
                    aduser = await cip.adminGetUser({UserPoolId:userpoolid,Username:username})
                    console.log("mesage err3")

                }       
                if(aduser.UserStatus == "UNCONFIRMED"){
                    console.log("herer")
                    cip.resendConfirmationCode({Username:myusername,ClientId:clientid}).then(()=>navi('/confirm')).catch(e=>console.log("mes code",e.message))
                }
                reject(err)
            
            
        }
        }) 
    })

}
export const ConfirmCode = (code:string,username:string):Promise<any>=>{
    console.log("confirm name",username)
    return cip.confirmSignUp({ClientId:clientid,Username:username,ConfirmationCode:code})

}
export const ConfirmPassCode = async (code:string,username:string,pass:string)=>{
   const cu = new cog.CognitoUser({Username:username,Pool:cup})
  return new Promise((resolve,reject)=>{
    cu.confirmPassword(code,pass,{onSuccess:()=>{resolve('')},onFailure:(e)=>{reject(e)}}) 
  }) 
}

export const ListUsersF = async()=>{
   return cip.listUsers({UserPoolId:userpoolid})
}
export const UserF = (username:string)=>{
    return cip.adminGetUser({UserPoolId:userpoolid,Username:username}) 
}
export const ResendCode = (username:string)=>{
    return cip.resendConfirmationCode({Username:username,ClientId:clientid}) 
}
export const ResendPasswordCode = (username:string)=>{
    const cu = new cog.CognitoUser({Username:username,Pool:cup})
    cu.forgotPassword({onSuccess:()=>console.log('setPass code success'),onFailure:(e)=>{throw e.message}})
}
export const EmailExist = async(email:string):Promise<UserType>=>{
    try{
       const users =  await cip.listUsers({UserPoolId:userpoolid})
       const user = users.Users.find(u=>{
            if(u.Attributes.find(x=>x.Name =='email' && x.Value ==email))
                return true
        })
        return user
    }catch(e){
        throw ''
    }
}


export const Hasy =(username:string)=>{
    return `${username}_${cup.getClientId()}`
}
export class HelpStorage{
    static getItem(key:string){
        let val = localStorage.getItem(key)
        return val?JSON.parse(val):null
    }
    static setItem(key:string,value:string){
        return localStorage.setItem(key,value)
    }
    static deleteItem(key:string){
        return localStorage.removeItem(key)
    }
}
export const RestoreSession = (username:string):cog.CognitoUser=>{
    let sessionData = HelpStorage.getItem(Hasy(username))
    if(!sessionData)
        return null    
    const sesData = {
        IdToken: new cog.CognitoIdToken({ IdToken: sessionData.idToken.jwtToken }),
        AccessToken: new cog.CognitoAccessToken({ AccessToken: sessionData.accessToken.jwtToken }),
        RefreshToken: new cog.CognitoRefreshToken({RefreshToken:sessionData.refreshToken.token})
      };
    console.log("sesData",sesData)
    const session = new cog.CognitoUserSession(sesData);
    let cu = new cog.CognitoUser({Username:username,Pool:cup})
    cu.setSignInUserSession(session)
    return cu
}


