import React from 'react'
import { Link } from 'react-router-dom'

export default function Missing() {
  return (
    <div style={{font:'2em'}}>
      Page not Found, Return to <Link to={'/signin'}>SignIn</Link>
    </div>
  )
}
