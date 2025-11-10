import React, { Dispatch,MutableRefObject,SetStateAction, useReducer,useRef, useState} from 'react'
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';
import './TabThink.css'
import Button from 'react-bootstrap/Button';
import { Navigate, Route, useNavigate, useSearchParams,Routes, Link } from 'react-router-dom';
import { axios9, Msg } from 'type2';
import { AxiosError } from 'axios';
import { Usecontext } from 'Component2/CreateContext';
interface Prop {
    UseSelect:Dispatch<SetStateAction<boolean>>
    countCheck:number
    Messages:Msg[]
    To_User:any
    ClearCheck:()=>void
    UseCountCheck: Dispatch<SetStateAction<number>>  
    result1_path:MutableRefObject<string>
    result2_path:MutableRefObject<string> 
    UpdateSelectInput:(s1:string,s2:string)=>void
    Message2:string[]
    UseMess2:Dispatch<SetStateAction<string[]>>  
    addDesInput:MutableRefObject<HTMLInputElement>
} 
export default function TabThink({UseSelect,UpdateSelectInput,UseCountCheck,ClearCheck,countCheck,Messages,To_User,result1_path,result2_path,Message2,UseMess2,addDesInput}:Prop) {
   
    const [param,UseSearchParams] = useSearchParams(new URLSearchParams())
    const {User}  = Usecontext()
    const navi = useNavigate()
    const [Message1,UseMess1] = useState<string[]>([]) 
    const [Pick,UsePick] = useState(-1) 
    const [SelectInput,UseSelectInput] = useState<string>('')
    const SimpleThink = async ()=>{
      let n = Messages.length 
      let diff =false 
      let i = n-1
      let new_msg:Msg[] = []
      while(i>=0 && !diff){
        for(let p=0;p<5&& i>=0;p++){
            if(i !=n-1 && Messages[i].sub != Messages[i+1].sub)
                diff = true
            new_msg.unshift(Messages[i])
            i -=1 
        }
      }
  
      try{
        let result = await axios9.post('/ai',new_msg,{params:{to:`${To_User?.firstname} ${To_User?.lastname}`,from:`${User.firstname} ${User.lastname}`}})
        console.log("result1 data",result.data);
        (Array.isArray(result.data?.content)) && UseMess1(result.data?.content)
      }catch(e){
         console.log(e.message,e.response,e?.code,e?.statusCode)
      }
    }
    return (
        <Tabs 
          defaultActiveKey="auto"
          transition={false}
          id="noanim-tab-example"
          onSelect={(key) => {
            if (key === "auto"){
              UseSelect(false); navi(`/mychat/${result1_path.current}?${param}`)
            }
            if(key === "select"){
              UseSelect(true);navi(`/mychat/${result2_path.current}?${param}`)
            }
            }}
        >
          <Tab  eventKey="auto" title="Auto">
            <div>
              <Routes>
                <Route path="" element={<div className="tab1">
                    <Button onClick={()=>{result1_path.current="result1"; navi(`/mychat/${result1_path.current}?${param}`);SimpleThink()}} style={{fontSize:'0.8em',padding:'3px'}} variant='secondary'>Re-Think</Button>
                </div>} ></Route>
                <Route path="result1" element={<>
                    <Link className="no_link_effect" onClick={()=>{result1_path.current=""}} to={`/mychat?${param}`}><i className="bi bi-chevron-left"></i> Return</Link> 
                    <div className='tab_suggest'>{
                      Message1.map((mes,idx)=> <div key={`${idx}_1`} onClick={()=>{UsePick(idx);UpdateSelectInput(mes,SelectInput);UseSelectInput(mes)}} style={idx==Pick?{border:'1px solid black',backgroundColor:'rgb(251, 254, 255)'}:{}} className='suggest'>{mes}</div> )
                    }</div>
                </>}></Route>

              </Routes>
            </div>
          </Tab>
          <Tab eventKey="select" title="Select">
          <div >
            <Routes>
                <Route path="" element={<>
                    <input ref={addDesInput} className="form-control" id="exampleInputEmail1" placeholder="Enter Description"/>
                    {countCheck >0 && <div className='count_item'><button onClick={(e)=>{UseCountCheck(0);ClearCheck()}} style={{fontSize:'0.8em'}} type="button" className="btn-close"></button> {`${countCheck} Items`}</div>}
                    </>}></Route>
                <Route path="result2" element={<>
                    <Link className="no_link_effect" onClick={()=>{result2_path.current=""}} to={`/mychat?${param}`}><i className="bi bi-chevron-left"></i> Return</Link> 
                    <div className='tab_suggest'>{
                      Message2.map((mes,idx)=> <div key={`${idx}_2`} onClick={()=>{UsePick(idx);UpdateSelectInput(mes,SelectInput);UseSelectInput(mes)}} style={idx==Pick?{border:'1px solid black',backgroundColor:'rgb(251, 254, 255)'}:{}}  className='suggest'>{mes}</div> )
                    }</div>
                </>}></Route>
            </Routes>
            
          </div>
          </Tab>
          
        </Tabs>
      );
}
