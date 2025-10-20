import React from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';

export default function ForceIntro() {
  const v = {x:1}
  console.log("forceintro")
  return (
    <div>
       {
        (v && Object.keys(v).length)?
            <Navigate to="signin" replace={true} ></Navigate>: <Navigate to="mypage" replace={true} ></Navigate>
      } 
    </div>
  )
}
