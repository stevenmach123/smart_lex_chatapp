import { Usecontext } from 'Component2/CreateContext'
import React, { ChangeEvent, Component, KeyboardEvent, useContext, useEffect, useRef, useState } from 'react'
import { Link, useLoaderData, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { axios9, days, Msg, table2, UserProp } from 'type2'
import './ChatPage.css'
import { table1 } from 'type2'
import TabThink from './TabThink'
import Form from 'react-bootstrap/Form'
import { GetObjectAclCommandOutput, GetObjectCommand, GetObjectCommandOutput, HeadObjectCommand, HeadObjectCommandOutput, PutObjectCommand } from '@aws-sdk/client-s3'
import { folder_user_img, folder_user_img2 } from 'type'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'


export default function ChatPage(){
  
   const v=  useLocation()
   const firstname_ = useRef<string>('')
   const lastname_ = useRef<string>('')
   const sub_ =useRef<string>('')
   const picture_ = useRef<string>('')
   const {UseReload,db,searchparam,User,Socket,ss3} = Usecontext()
   const tokenGroup  =useRef<string>('')
   const [Messages,UseMessages] = useState<Msg[]>([])
   const mynote =  useRef<any>(null)
   const timerRef = useRef(null);
   const [onStatus,UseOnStatus] = useState<string>('off') 
   const [think,UseThink] = useState<boolean>(false)
  const [toggle,UseTog] = useState<boolean>(false)
  const [select,UseSelect] = useState<boolean>(false)
  const [param,UseSearchParams] = useSearchParams(new URLSearchParams())
  const navi = useNavigate()
  const location = useLocation()
  const [images, setImages] = useState([]);
  const [countCheck,UseCountCheck] = useState<number>(0)
  const ChatBox  = useRef<HTMLDivElement>(null)
  const result1_path  = useRef<string>('')
  const result2_path  = useRef<string>('')
  const addDesInput = useRef<HTMLInputElement>(null)
   const butLocation  = ()=>{
      console.log(location.pathname)
   }
   useEffect(()=>{
    if(!Socket)
       return 
    Socket.onmessage  = (event)=>{
      console.log("on mes2",JSON.parse(event.data)) 
      const v = JSON.parse(event.data)
      if(v.action == 'sendPrivate'  && v.to_sub != sub_.current){
        clearTimeout(timerRef.current)
        timerRef.current = setTimeout(()=>UseMessages(x=>[...x,v]),300)
      }
      else if((v.action == '$disconnect' ||v.action =='setName') && v?.sub == sub_.current ){
          db.current.query({
            TableName:table1,
            KeyConditionExpression:'a=:a',
            ExpressionAttributeValues:{":a":v.sub}
          }).then((vv)=>{
              UseOnStatus(vv.Items[0]?.data[1]) 
              
          })
      }
    }
   },[Socket])
   
   useEffect(()=>{
        if(!v.state)  
          return 
        console.log('v.state')    
        const {firstname,lastname,sub,picture}:UserProp =  v.state.user
        console.log("picture",picture)
        UseReload(x=>x+1) 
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
          const t_friend = await db.current.get({
            TableName:table1,
            Key:{a:sub,b:'0'}
          })
          tokenGroup.current =t.Item['one_connect'][sub]
          UseOnStatus(t_friend.Item['data'][1])
          console.log("v4",tokenGroup.current)
          const msg = await db.current.query({
            TableName:table2,
            KeyConditionExpression:"id=:id",
            ExpressionAttributeValues:{":id":tokenGroup.current},
          })
          let mymess = msg.Items.map(async it=>{
              let vv:string[]=[]
              if(it?.pictures && it.pictures?.length >0){
                  for(let name of it.pictures){
                    const com = new GetObjectCommand({Bucket:'friend-chat',Key:`${folder_user_img2}/${name}`})
                    const vi = await ss3.current.send(com).catch(e=>{if(e.message.includes('no'))return ''})
                    if(vi){ 
                      const buf = await (vi as GetObjectCommandOutput).Body.transformToByteArray();
                      const ur = URL.createObjectURL(new Blob([buf]))
                      vv.push(ur)
                    }
                  }
              }
              it.pictures =vv
              return it
          })
          let mymess2 =await Promise.all(mymess)
          console.log(mymess2.map(x=>x?.pictures))
          UseMessages(mymess2)
          UseReload(x=>x+1) 
        
          }   
          catch(e){
            console.log('chatpage err',e?.message,e?.code,e?.name,e?.repsonse)
          }
          
          }
        firstname_.current = firstname
        lastname_.current = lastname
        sub_.current = sub;
        new Promise(async (resolve,reject)=>{
          try {
          const com1 = new GetObjectCommand({Bucket:'friend-chat',Key:`${folder_user_img}/${picture}`})
          picture_.current = picture?  await getSignedUrl(ss3.current, com1, { expiresIn: 60*60*24 }).catch(e=>''):''
          UseReload(x=>x+1)
          resolve('')
          }catch(e){resolve(e.message)}
        }).then()
       
        doo()
        
   },[User])

   useEffect(()=>{
    if(ChatBox.current) 
        ChatBox.current.scrollTop = ChatBox.current.scrollHeight
   },[Messages])

  const handleUpload = (e:ChangeEvent<HTMLInputElement>)=>{
    let v = Array.from(e.target.files)
    
    let v2 = v.map(x=>({src: URL.createObjectURL(x),name:x?.name,file:x}))
    setImages((prev) =>{console.log([...prev, ...v2]) ;const ee= [...prev, ...v2];return ee});
  }

  const Send = (e)=>{
    e.preventDefault();
    const note = mynote.current.value.trim()  
    let timy =Date.now()
    let time = new Date(timy).toISOString()
    let pictures = images.map(x=>x.name)
    let pictures2 = images.map(x=>x.src)
    UseMessages(mymsg=>{
      db.current.update({
        TableName:table2,
        Key: {id:tokenGroup.current,time:time},
        UpdateExpression:"SET message=:message, #sub=:sub, firstname=:firstname,lastname=:lastname, pictures=:pictures",
        ExpressionAttributeNames:{"#sub":"sub"},
        ExpressionAttributeValues:{":message":note,":sub":User.sub,":firstname":User.firstname,":lastname":User.lastname,":pictures":pictures}
      }).catch(e=>console.log('chatpage msg',e.message,e.name)) 
      Socket.send(JSON.stringify({action:'sendPrivate',key:'ha',id:tokenGroup.current,message:note,time,sub:User.sub,to_sub:sub_.current,firstname:User.firstname,lastname:User.lastname}))
      return [...mymsg,{id:tokenGroup.current,message:note,time,sub:User.sub,firstname:User.firstname,lastname:User.lastname,pictures:pictures2}]
      
    })
    mynote.current.value = ""
    setImages([]) 
  }
  const ImageUp =async ()=>{
    try{
    let idx = 0
    for(let im of images){
      console.log(im)
      const im1 = im.file as File
      const im1_buff = await im1.arrayBuffer()
      const com =  new HeadObjectCommand({Bucket:'friend-chat',Key:`${folder_user_img2}/${im.name}`})
      const re = await ss3.current.send(com).catch(e=>{if(e.message.includes('known')){return ''}})
      console.log('re',re)
      if(re ){
        
        const newHash  = (await axios9.post('/hash',new Uint8Array(im1_buff),{headers:{'Content-Type': 'application/octet-stream' }})).data
        const existingHash = (re as HeadObjectCommandOutput).Metadata['hash']
        console.log("existingHash",existingHash)
        if (existingHash === newHash) {
          console.log('Same file already exists',(re as HeadObjectCommandOutput));
          continue 
        }
        const token = (await axios9.get('/token2')).data
        ss3.current.send(new PutObjectCommand({Bucket:'friend-chat',Key:`${folder_user_img2}/${im.name}${token}`,Body:new Uint8Array(im1_buff),ContentType:im1.type,Metadata:{'hash':newHash} }))
        images[idx].name = `${im.name}${token}`
      }else{
        const tHash  = (await axios9.post('/hash',new Uint8Array(im1_buff),{headers:{'Content-Type': 'application/octet-stream' }})).data
        ss3.current.send(new PutObjectCommand({Bucket:'friend-chat',Key:`${folder_user_img2}/${im.name}`,Body:new Uint8Array(im1_buff),ContentType:im1.type,Metadata:{'hash':tHash} }))
      }
      idx++
    }
    }
    catch(e){
      console.log("Image Up error",e.message,e.name)
    }
  }
  
  const handleInput = (e:ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height ="2em"
    e.target.style.height = e.target.scrollHeight + 'px';
  };
  const HandleKeyDown = (e:KeyboardEvent<HTMLTextAreaElement>)=>{
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if(select&&!location.pathname.split('/').includes('result2')){
        BoxSelectMessage().then(r=>{
          result2_path.current ="result2"
          navi(`result2?${param.toString()}`)
        })
     
      }else{
        if(e.currentTarget.value.trim().length >0 || images.length >0){
          ImageUp().then(()=>Send(e))
        }
      }
    } 
  }
  const deleteImage = (img:any)=>{
    let image = images.filter((im)=>im.src != img.src)
    setImages(image)
  }
  const TogFun  =(e:ChangeEvent<HTMLInputElement>) =>{
    if(e.target.checked)
      UseCountCheck(num => num+1)
    else 
      UseCountCheck(num => num-1<0?0:num-1) 
  }
  const ClearCheck =()=>{
    let c = document.querySelectorAll('.form-check-input') as NodeListOf<HTMLInputElement>
    for(let c_v of c)
       c_v.checked = false 
  }
  const UpdateSelectInput = (w:string,prev_w:string)=>{
    if(w == prev_w) return
    const idx = (mynote.current.value as string).indexOf(prev_w)
    if(idx >=0 && prev_w != ''){
      mynote.current.value = (mynote.current.value as string).replace(prev_w,'')
    }
    mynote.current.value +=`${w}`
    mynote.current.style.height = 'auto';
  }
  const [Message2,UseMess2] = useState<string[]>([])
  
  const BoxSelectMessage = async()=>{
    if(!addDesInput.current  || addDesInput.current.value =="" ||countCheck==0) return
    let c = document.querySelectorAll('.form-check-input') as NodeListOf<HTMLInputElement>
    let new_msg:Msg[] = []
    for(let i =0;i<Messages.length;i++){
      if(c[i].checked)
        new_msg.push(Messages[i])
    }
    try{
      let result = await axios9.post('/ai',new_msg,{params:{from_des:addDesInput.current.value,ai_select:2,to:`${firstname_.current} ${lastname_.current}`,from:`${User.firstname} ${User.lastname}`}})
      console.log("result2 data",result.data);
      (Array.isArray(result.data?.content)) && UseMess2(result.data?.content)
    }catch(e){
      console.log(e.message,e.response,e?.code,e?.statusCode)
    }
  }

  const isPicture =(sub:string)=>{
      if(sub!= User.sub){
          if(picture_.current)
            return picture_.current
          else 
            return null
      }
      else{
          if(User.picture)
            return User.picture
          else 
            return null
      }
  } 
  const difftime =(time:string,prev_time:string):number=>{
    let timy = new Date(time).getTime()
    let timy2 = new Date(prev_time).getTime()
    return  Math.abs(timy-timy2)
  }
  const getDay = (time:string):string =>{
      let cur = new Date().toDateString()
      let cur2 = cur.split(' '); cur2[2] = (parseInt(cur2[2],10) + 1).toString()
      let cur3 = cur2.join(' ')
      let cur_date = new Date(cur3)
      let msg_date = new Date(time)
      
      const M = (h:number):string=>{
        const period = h >= 12 ? "PM" : "AM";
        return period
      }
      if(Math.abs(cur_date.getTime()-msg_date.getTime()) < 1000*60*60*24){
        return `${msg_date.getHours()}:${msg_date.getMinutes()}${M(msg_date.getHours())}`
      }
      else if(Math.abs(cur_date.getTime()-msg_date.getTime()) < 1000*60*60*24*7){
        return `${days[msg_date.getDay()]} ${msg_date.getHours()}:${msg_date.getMinutes()}${M(msg_date.getHours())}`
      }
      else{
        const er = msg_date.toString().split(' ')
        return `${er[1]} ${er[2]} ${er[3]}, ${msg_date.getHours()}:${msg_date.getMinutes()}${M(msg_date.getHours())}`
      }
  }
  return(
    <div className='flex_expand relative'>
          <div style={{maxHeight:'fit-content',background:'rgb(239, 243, 245)',boxShadow:"0 1px 2px 1px rgba(0, 0, 0, 0.1)"}}> 
            <Link className="no_link_effect" to={`/mypage?${searchparam}`}><i className="bi bi-chevron-left"></i></Link> 
            &nbsp; {`${firstname_.current} ${lastname_.current}`} &nbsp;&nbsp; <span style={{color:onStatus=='off'?'red':'green'}}>{onStatus=='off'?`Offline`:`Online`}</span>
          </div>
          {/* <button onClick={butLocation}>Test</button> */}

          <div className='chat_row'> 
              {images.length > 0&&<div className='images_up'>{
                images.map((img) => (
                  <div style={{position:'relative'}}>
                    <i onClick={e=>deleteImage(img)} style={{position:'absolute',top:0,right:0,marginRight:'0.1em',marginTop:'0.1em',background:'white', lineHeight: 0,borderRadius:'50%'}} className="bi bi-x-circle" ></i>
                    <img key={img.src}
                    src={img.src}
                    style={{ objectFit: "cover",width:'5.5em' ,height: "5em" }} />
                  </div>
                ))
              }</div>}
              <div className='chat_row2'> 
                <div className="chat_feature" style={{flexGrow:1}}>
                    <i onClick={()=>{UseThink(!think);
                        if(select) UseSelect(false)  
                        UseCountCheck(0)
                    }} style={{fontSize:'1.4em',color:think &&'orange'}} className={'bi-lightbulb'}/>
                    <label style={{cursor:'pointer'}}>
                      <i style={{fontSize:'1.4em'}} className="bi bi-image me-2"></i>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        onChange={e=>handleUpload(e)}
                      />
                   </label>

                </div>
                <div  style={{flexGrow:2.3,display:'flex',alignItems:'center'}} >
                    <textarea  ref={mynote}  onChange={handleInput} onKeyDown={HandleKeyDown} style={{width:'90%'}} placeholder='Text' required></textarea>
                    <button onClick={(e)=>{
                      if(select&&!location.pathname.split('/').includes('result2')){
                        BoxSelectMessage().then(v=>{
                        result2_path.current ="result2"
                        navi(`result2?${param.toString()}`)
                        })
                        
                      }else{
                        if((mynote.current.value as string).trim().length >0 || images.length >0){
                           ImageUp().then(()=>Send(e))
                        }
                      }
                    }} className='no_button'><i style={{fontSize:'1.3em',marginLeft:'0.3em',color:select&&!location.pathname.split('/').includes('result2') &&'orange'}} className='bi bi-send-arrow-up'></i></button>
                </div>
              </div>
              {think &&<div onClick={()=>UseTog(!toggle)} style={{textAlign:'center',background:'rgb(224, 236, 240)',lineHeight:0,padding:0,height:'0.7em'}}>
                <i  style={{position:'relative',top:'-0.2em'}} className={toggle?'bi-chevron-down':'bi-chevron-up'}/>
              </div> }
              {think && <div style={{display:!toggle && 'none'}}><TabThink addDesInput={addDesInput} UseMess2={UseMess2} Message2={Message2} result1_path={result1_path} result2_path={result2_path} UpdateSelectInput={UpdateSelectInput} ClearCheck={ClearCheck} UseCountCheck={UseCountCheck} Messages={Messages} To_User={{firstname:firstname_.current,lastname:lastname_.current}} UseSelect={UseSelect} countCheck={countCheck}/></div> }
              
          </div> 
          
          <div ref={ChatBox} className='chat_box'>{
            Messages.map((Msg,idx)=><div>
            <div className={idx==0||(difftime(Messages[idx]?.time,Messages[idx-1]?.time)>4*60*1000)?'time':'displayno'}>{<div>{getDay(Msg.time)}</div>
            
            }</div>
            <div key={idx} className={Msg.sub!=User.sub?'chat_message':'chat_message reverse'}>
              {think &&<span style={{alignSelf:'flex-end',display:(!select || location.pathname.split('/').includes('result2')) && 'none'}}><Form.Check
                inline
                onChange={TogFun}
              name="group1"
              type='checkbox'
              className="check_ci"
              id={`check-${idx}`}
              /></span> }
              <div style={{height:isPicture(Msg.sub) && '1.5em' ,width:isPicture(Msg.sub)&&'1.5em',fontSize:!isPicture(Msg.sub)&&'1.5em',overflow:isPicture(Msg.sub)&&'hidden',display:'flex',borderRadius:'50%',border:'0px solid red',alignSelf:'flex-end'}}>{isPicture(Msg.sub)?<img src={Msg.sub!=User.sub?picture_.current:User.picture}/>:<i className='bi bi-person-circle'></i> }</div>
              
              <div style={{maxWidth:"78%",width:'fit-content',display:'flex',flexDirection:'column',border:'0px solid red'}}>
                {Msg.pictures.map((st,idx)=><img key={idx} src={st} className='images_chat'></img>)}
                <div  className={Msg.sub!=User.sub?'bubble_other':'bubble_user'}>{Msg.message}</div>
              </div>

            </div>
            </div>)
          }</div>

          {/* <div className='parent'>
            <div style={{height:'10px'}}>hi sdfsdf</div> 
            <div style={{height:'10px'}}>hi2</div>  
          </div> */}
         

       
    </div>
  )
}

