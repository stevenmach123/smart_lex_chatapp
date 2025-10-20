import Reactfrom, { FormEvent, useRef, useState } from 'react'
import Form from 'react-bootstrap/Form'
import Button from 'react-bootstrap/Button';
import { cup,Signup1 } from 'type';
import { Link, useNavigate } from 'react-router-dom';
import '../App.css'
import { missingInfoProp,emailRegex,regex } from 'type2'
import MissingInfo from 'Component2/MissingInfo';
import { Usecontext } from 'Component2/CreateContext';

export default function Signup(){
  const errref = useRef<{[key:string]:string}>({}) 
  const [reload,usereload] = useState<number>(0)
  const inforef = useRef<missingInfoProp[]>([])


  const navi = useNavigate()
  const{ usernameref}  = Usecontext()
  const Sub =async (e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault()
    try{
    const formData = new FormData(e.currentTarget);
    const firstname = formData.get('firstname');
    const lastname = formData.get('lastname');
    const gender= formData.get('gender');
    const username = formData.get('user');
    const email = formData.get('email');
    const password= formData.get('pass');
    
    inforef.current =[]
    if(!emailRegex.test(email as string)){
        inforef.current.push({ttype:"error",text:"Email is not in valid"})
    }
    if(!regex.test(firstname as string) || !regex.test(lastname as string)){
        inforef.current.push({ttype:"error",text:"Name should be regular letter"})
    }

    if(!inforef.current.length){
        await Signup1({firstname,lastname,email,gender,username,password},{navi,usernameref})
       
    }
    }catch(e){
        console.log("signup err",e)
        inforef.current.push({ttype:"error",text:JSON.stringify(e)})
    }
    usereload(n=>n+1)
  }  
  return (<div style={{height:'100vh',display:'flex',flexDirection:'column',justifyContent:'center'}}>
    <Form onSubmit={Sub}  className="display_grid">
    <div className="grids"><MissingInfo  arr={inforef.current}></MissingInfo></div>
    <Form.Group  className="mb-1 grid1">
        <Form.Label>FirstName</Form.Label>
        <Form.Control name='firstname' placeholder='enter' style={{width:"12em"}} required />
    </Form.Group>
    <Form.Group   className="mb-1 grid2">
        <Form.Label>LastName</Form.Label>
        <Form.Control name='lastname' placeholder='enter' style={{width:"12em"}} required/>
    </Form.Group>
    <Form.Group className="mb-1 grid1">
        <Form.Label>Gender</Form.Label>
        <Form.Select  name="gender" style={{width:"12em"}} required>
        <option value='' defaultChecked={true}>Select</option>
        <option value="m">Male</option>
        <option value="f">Female</option>
        </Form.Select>
    </Form.Group>
    <Form.Group   className="mb-1 grid2">
        <Form.Label>Email</Form.Label>
        <Form.Control name='email' placeholder='enter' style={{width:"12em"}} required/>
    </Form.Group>
    <Form.Group className="mb-1 grids" >
        <Form.Label>Username</Form.Label>
        <Form.Control name="user" placeholder='enter'  className="w-30" required/> 
    </Form.Group>
    <Form.Group className="mb-1 grids" >
        <Form.Label>Password</Form.Label>
        <Form.Control name="pass" placeholder='enter'  className="w-30" required/> 
    </Form.Group>
    <div className="grids" style={{textAlign:"center",font:"2em"}}>
        <Button type='submit' variant="primary">SignUp</Button>
        <Link to="/signin"><p style={{textDecoration:'underline solid 1px black',color:"black"}} >SignIn</p></Link>
    </div>
    </Form>
   
    </div>)
   
}
