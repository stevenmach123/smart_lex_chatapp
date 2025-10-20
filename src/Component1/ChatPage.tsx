import { Usecontext } from 'Component2/CreateContext'
import React, { ChangeEvent, Component, KeyboardEvent, useContext, useEffect, useRef, useState } from 'react'
import { Link, useLoaderData, useLocation } from 'react-router-dom'
import { axios9, Msg, table2, UserProp } from 'type2'
import './ChatPage.css'
import { table1 } from 'type2'



export default function ChatPage(){
  
   const v=  useLocation()
   const firstname_ = useRef<string>('')
   const lastname_ = useRef<string>('')
   const sub_ =useRef<string>('')
   const {UseReload,db,searchparam,User,Socket} = Usecontext()
   const tokenGroup  =useRef<string>('')
   const [Messages,UseMessages] = useState<Msg[]>([])
   const mynote =  useRef<any>(null)
   const timerRef = useRef(null);
   useEffect(()=>{
    if(!Socket)
       return 
    console.log("mes2")
    Socket.onmessage  = (event)=>{
      console.log("on mes2",event.data) 
      const v = JSON.parse(event.data)
      if(v.action == 'sendPrivate'  && v.to_sub != sub_.current){
        clearTimeout(timerRef.current)
        timerRef.current = setTimeout(()=>UseMessages(x=>[...x,v]),300)
        
      }
    }
  
   },[Socket])
   useEffect(()=>{
        if(!v.state)  
          return 
        console.log('v.state')    
        const {firstname,lastname,sub}:UserProp =  v.state.user
        const doo = async ()=>{
          try{
          await db.current.update({
            TableName:table1,
            Key: {a:User.sub,b:"0"},
            UpdateExpression:"SET one_connect=if_not_exists(one_connect,:em)",
            ExpressionAttributeValues:{":em":{}}
          })
          const friend_query = await db.current.query({
              TableName:table1,
              KeyConditionExpression:"a=:a",
              FilterExpression:"attribute_exists(one_connect.#sub)",
              ExpressionAttributeNames:{"#sub":User.sub},
              ExpressionAttributeValues:{":a":sub}
          })
          console.log('v2')
          if(friend_query.Count){
            console.log('v22')
            await db.current.update({
              TableName:table1,
              Key: {a:User.sub,b:"0"},
              UpdateExpression:"SET one_connect.#sub=if_not_exists(one_connect.#sub,:token)",
              ExpressionAttributeNames:{"#sub":sub},
              ExpressionAttributeValues:{":token":friend_query.Items[0]['one_connect'][User.sub]}
            })
          }
          else{
            const token_group = await axios9.get('/token')
            await db.current.update({
              TableName:table1,
              Key: {a:User.sub,b:"0"},
              UpdateExpression:"SET one_connect.#sub=if_not_exists(one_connect.#sub,:token)",
              ExpressionAttributeNames:{"#sub":sub},
              ExpressionAttributeValues:{":token":token_group.data}
            })
          }
          console.log('v3')
          const t = await db.current.get({
            TableName:table1,
            Key:{a:User.sub,b:'0'}
          })
          tokenGroup.current =t.Item['one_connect'][sub]
          console.log("v4",tokenGroup.current)
          const msg = await db.current.query({
            TableName:table2,
            KeyConditionExpression:"id=:id",
            ExpressionAttributeValues:{":id":tokenGroup.current},
          })
          UseMessages(msg.Items)
          
          }   
          catch(e){
            console.log('chatpage err',e?.message,e?.code,e?.name,e?.repsonse)
          }
          
          }
        firstname_.current = firstname
        lastname_.current = lastname
        sub_.current = sub
        doo()
        UseReload(x=>x+1) 
   },[User])

  const Send = (e)=>{
    e.preventDefault();
    const note = mynote.current.value  
    let time =Date.now().toString()
    let picture = User.picture ? User.picture:''
    UseMessages(mymsg=>{
      db.current.update({
        TableName:table2,
        Key: {id:tokenGroup.current,time:time},
        UpdateExpression:"SET message=:message, #sub=:sub, firstname=:firstname,lastname=:lastname,picture=:picture ",
        ExpressionAttributeNames:{"#sub":"sub"},
        ExpressionAttributeValues:{":message":note,":sub":User.sub,":firstname":User.firstname,":lastname":User.lastname,":picture":picture}
      }).catch(e=>console.log('chatpage msg',e.message,e.name)) 
      Socket.send(JSON.stringify({action:'sendPrivate',key:'ha',id:tokenGroup.current,message:note,time,sub:User.sub,picture:picture,to_sub:sub_.current,firstname:User.firstname,lastname:User.lastname}))
      return [...mymsg,{id:tokenGroup.current,message:note,time,sub:User.sub,picture,firstname:User.firstname,lastname:User.lastname}]
    })
    mynote.current.value = ""
  }
  const handleInput = (e:ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height ="2em"
    e.target.style.height = e.target.scrollHeight + 'px';
  };
  const HandleKeyDown = (e:KeyboardEvent<HTMLTextAreaElement>)=>{
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      Send(e)
    } 
  }
 
  return(
    <div className='flex_expand relative'>
          <div style={{maxHeight:'fit-content',background:'rgb(239, 243, 245)',boxShadow:"0 1px 2px 1px rgba(0, 0, 0, 0.1)"}}> 
            <Link className="no_link_effect" to={`/mypage?${searchparam}`}><i className="bi bi-chevron-left"></i></Link> 
            &nbsp; {`${firstname_.current} ${lastname_.current}`} &nbsp;&nbsp;<span>Online</span>
          </div>

          <div className='chat_row'> 
              <div className="chat_feature" style={{flexGrow:1}}>dasdas</div>
              <div  style={{flexGrow:2.7,display:'flex',alignItems:'center'}} >
                  <textarea  ref={mynote}  onChange={handleInput} onKeyDown={HandleKeyDown} style={{width:'90%'}} placeholder='Text'></textarea>
                  <button onClick={Send} className='no_button'><i style={{fontSize:'1.3em',marginLeft:'0.3em'}} className='bi bi-send-arrow-up'></i></button>
              </div>
          </div> 

          <div className='chat_box'>{
            Messages.map((Msg,idx)=>
            <div key={idx} className={Msg.sub!=User.sub?'chat_message':'chat_message reverse'}>
              <span style={{fontSize:'1.5em',display:'flex',alignSelf:'flex-end'}}>{User.picture?<img src={User.picture}/>:<i className="bi bi-person-circle"></i>}</span>
              <div className={Msg.sub!=User.sub?'bubble_other':'bubble_user'}>{Msg.message}</div>
            </div>)
          }</div>

          {/* <div className='parent'>
            <div style={{height:'10px'}}>hi sdfsdf</div> 
            <div style={{height:'10px'}}>hi2</div>  
          </div> */}
         

       
    </div>
  )
}

