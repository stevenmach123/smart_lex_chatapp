import React from 'react'
import { missingInfoProp } from 'type2'
interface prop {
    arr:missingInfoProp[]
    se?: {x:number}
}

export default function MissingInfo({arr}:prop):JSX.Element {
  return (
    <ul>{
       arr.map((ob,i)=>(
        <li key={i}><span style={{color:ob.ttype=='error'?'red':'green',position:'relative',left:'-0.3em',fontWeight:'600'}}>{ob.text}</span></li>   
       )) 
    }</ul>
  )
}
