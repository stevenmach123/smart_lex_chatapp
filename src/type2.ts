import { AttributeType } from '@aws-sdk/client-cognito-identity-provider';
import { MutableRefObject, RefObject } from 'react';
import { NavigateFunction } from 'react-router-dom';
import axios from 'axios'
export const wsUrl = "wss://fqi4gyhzg0.execute-api.us-east-1.amazonaws.com/production"
export const table1 = 'good_friend'

export const table2 = 'chat_friend'
export const axios9 = axios.create({
    baseURL: 'https://dx4k3cm6-3080.use.devtunnels.ms/',
    headers: {
      'Content-Type': 'application/json',
    },
  });
export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;  
export const  regex = /^[A-Za-z]+$/
export const pass_regrex =  /^(?=.*[A-Za-z])(?=.*\d).+$/;
export const c_api = ""
export const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export interface missingInfoProp{
    ttype:string,
    text:string
}
export interface signInProp{
    navi?:NavigateFunction
    usernameref?:MutableRefObject<string>
}
export interface signUpProp{
    navi?:NavigateFunction
    usernameref?:MutableRefObject<string>
}
export interface UserProp{ 
    Username:string,
    firstname?:string, 
    lastname?:string,
    picture?:string,
    sub?:string,
    email?:string,
    gender?:string,
    MFAOptions?:any
    [key: string]: any
}

export interface Msg{
    firstname?:string, 
    lastname?:string,
    message?:string,
    sub?:string,
    time?:string
    id?:string 
    pictures?:string[]
} 
