import React, { FormEvent, useRef, useState } from 'react'
import { ConfirmCode,ConfirmPassCode,EmailExist,ResendCode, ResendPasswordCode } from 'type'
import { useNavigate, useNavigation } from 'react-router-dom'
import { Usecontext } from 'Component2/CreateContext'
import MyNavBar  from 'Component2/MyNavBar'
import { emailRegex, missingInfoProp } from 'type2'
import MissingInfo from 'Component2/MissingInfo'
import 'App.css'
export default function Confirm({context,passk}:{context:string,passk?:{password:string,Username:string}}) {
  const re = useRef<HTMLInputElement>(null)
  const navi = useNavigate()
  const {usernameref} = Usecontext() 
  const inforef = useRef<missingInfoProp[]>([])
  const [reload,usereload] = useState<number>(0)
  const [count, setCount] = useState(0);

  const Sub  =async ()=>{
    try{
       if(!context){
        await ConfirmCode(re.current.value,usernameref.current)
        navi('/signin',{state:{info:{ttype:'correct',text:"user is successful vertified, login again"}}})
       }else if(context =='pass'){
          await ConfirmPassCode(re.current.value,passk?.Username,passk?.password)
          navi('.',{state:{Username:passk.Username,Success:true}})
       }
        
    }catch(e){ 
        console.log('confirm code err',e)
        inforef.current  =[{ttype:'error',text:e.message}]
        usereload(n=>n+1)
    }
  }
  const Resendcode = async (num:number)=>{ 
    try{
       if(!context){
        ResendCode(usernameref.current)
       }else if(context=='pass'){
          ResendPasswordCode(passk.Username)
       }
       setCount(num)
       const timy = setInterval(()=>{
          setCount(n=>{ 
            if(n<=0){
              clearInterval(timy);
              return 0;
            }
            return n-1
          })
       },900)
    }catch(e){
      inforef.current  =[{ttype:'error',text:e?.message}]
    
      usereload(n=>n+1)
    }
  }
  
  return (<div style={!context?{height:'100vh',position:'relative'}:{}}>
    {!context?<MyNavBar/>:<></>}
    <div className={!context?'middle2':''} >
      < MissingInfo arr={inforef.current}></MissingInfo>
      <div className="form-group">  
      <label>Enter confirmation code:</label>
      <input ref={re}  placeholder="Enter code" className="form-control" type="text" required/>
      <button onClick={Sub} className="btn btn-primary">Confirm</button>
      <p> <span className={count<=0 ?'working':'disable'} onClick={e=>count <=0?Resendcode(15):undefined}>Resend Code</span>&nbsp; <span className={count<=0?'displaynone':'displaythis'}>Wait before {count}s</span> </p>
      </div>
    </div>
    </div>
  )
}



/////




export  function ConfirmEmail() {
  const inforef = useRef<missingInfoProp[]>([])
  const navi  =useNavigate()
  const {UseReload}  = Usecontext()

  const Submit = async (e:FormEvent<HTMLFormElement>)=>{
    const fr = new FormData(e.currentTarget)
    e.preventDefault()
    const email = fr.get('email') as string
    try{
    inforef.current= []
    if(!emailRegex .test(email as string))
        inforef.current.push({ttype:'error',text:'Email is not valid'})
    if(inforef.current.length ==0){
      const user = await EmailExist(email) 
      navi('/set_pass',{state:{Username:user.Username}})
    }
    }catch(e){
        inforef.current.push({ttype:'error',text:JSON.stringify(e)})
    }
    UseReload(x=>x+1)
  
  }
  return (<div style={{height:'100vh',position:'relative'}} > 
    <MyNavBar/> 
      <form onSubmit={Submit} className='middle2'>
        <  MissingInfo se={{x:1}} arr={inforef.current}></MissingInfo>
        <div className="form-group">    
        <label>Enter Email:</label> 
        <input  placeholder="Email" name="email" className="form-control" required/>
        <button type="submit" className="btn btn-primary">Enter</button>
        </div>
      </form>
     
  </div>)
}