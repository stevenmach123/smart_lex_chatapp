import React from 'react'
import { missingInfoProp } from 'type2'
interface prop {
    arr:missingInfoProp[]
    se?: {x:number}
}

export default function MissingInfo({arr}:prop) {
  return (
    <ul style={{position:'relative'}}>{
       arr.map((ob,i)=>(
        <li key={i}><span style={{color:ob.ttype=='error'?'red':'green',position:'relative',left:'-0.3em',fontWeight:'600'}}>{ob.text}</span></li>   
       )) 
    }</ul>
  )
}
