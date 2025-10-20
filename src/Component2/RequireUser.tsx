import { cup } from 'type'
import React, { useEffect, useState } from 'react'
import { Usecontext } from './CreateContext'
import { Navigate, Outlet } from 'react-router-dom'

export default function RequireUser() {
  const {cu}=Usecontext()
  const [ms,UseMs] = useState<string>('success')
  useEffect(()=>{
      console.log('require user',cu?.current)
      // cu?.current?.getSession((err,ses)=>{
      //   if(err)
      //     UseMs('fail')
      //   UseMs('success')
      // })
      // setTimeout(()=>!cu?.current&&UseMs('fail'),1000)
  },[])
  return (
    <div >{ms=='loading'?<span>loading...</span>:ms=='success'?<Outlet></Outlet>:<Navigate to={'signin'}/>
      
    }</div>
  )
}

