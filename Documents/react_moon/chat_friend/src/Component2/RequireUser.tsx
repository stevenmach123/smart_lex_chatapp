import React from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { cup } from 'type';

export default function RequireUser() {
  const v = {}
  console.log("requireuser")
  return (
    <div>
       {
        (!cup.getCurrentUser())?
            <Navigate to="/" replace={true} ></Navigate>:<div style={{display:'flex',flexDirection:'column',height:'100vh'}}> <Outlet/></div>
      } 
    </div>
  )
}
