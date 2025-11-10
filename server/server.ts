import express,{Response,Request} from "express"
import cors from 'cors'
import cog from 'amazon-cognito-identity-js'
import pro from '@aws-sdk/client-cognito-identity-provider'
import {CognitoIdentity, CognitoIdentityClient} from '@aws-sdk/client-cognito-identity'
import { fromCognitoIdentityPool} from '@aws-sdk/credential-provider-cognito-identity'

import * as openi from "@langchain/openai";
import *  as mes from "@langchain/core/messages"
import *  as prom from "@langchain/core/prompts"
import { DynamoDB } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocument } from "@aws-sdk/lib-dynamodb";
import {GetObjectCommand, S3} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import  readline from 'readline';
import  crypto from 'crypto'
const app = express();
const PORT = 3080
app.use(cors({origin:["https://dx4k3cm6-3000.use.devtunnels.ms","http://localhost:3000"],credentials:true

}));




app.use(express.json({limit:'1gb'}));
app.use(express.urlencoded({ extended: true }));
const cip = new pro.CognitoIdentityProvider({region:'us-east-1'})   
const open  =  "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"
const userpoolid = "us-east-1_fz9Xqf1sq"
const ClientId  = "t610eakl7nroij3d8r5sd0m25"
const  identityPoolId = "us-east-1:cc273fe8-c7a9-484f-af95-6b87fde69ea2"
const credential1 = fromCognitoIdentityPool({client: new CognitoIdentity({region:'us-east-1'}),identityPoolId})

let cup = new cog.CognitoUserPool({ClientId,UserPoolId:userpoolid})
const dbb = new DynamoDB({region:'us-east-1',credentials:credential1})
const db = DynamoDBDocument.from(dbb)
const s3 = new S3({region:'us-east-1',credentials:credential1})
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });


app.post('/test/signup', (req: Request, res: Response) => {
    const {email,phone,password} = req.body
    

    if(email && parseInt(phone) && password){
        const atr = [new cog.CognitoUserAttribute({Name:"preferred_username",Value:"hi"}), 
            new cog.CognitoUserAttribute({Name:"phone_number",Value:`+1${phone}`}),
            new cog.CognitoUserAttribute({Name:"email",Value:email}),
        ] 
        let cu_data = {Pool:cup,Username:email}
        let cu=  new cog.CognitoUser(cu_data)
        
        cup.signUp(email,password,atr,[],async (err,result)=>{
            if(err){
                return res.status(403).json(`err ${err}`);}
    
            return res.status(200).json({session:result?.user.getSignInUserSession()})
           
        })    
    }else
        return res.status(403).json("no good");
    
});

app.post('/test/reau',async (req: Request, res: Response)=>{
    const {email } = req.body
    try{
    const code = await cip.resendConfirmationCode({ClientId,Username:email})
    console.log(code)
    return res.status(200).json()
    }catch(e){
        return res.status(403).json(`no good ${e}`);
    }
})


app.post('/test/signin',(req: Request, res: Response) => { 
    try{
    const {email,password,newphone,newpass} = req.body
    if(!email)
        return res.status(403).json("no good");
    let cu_data = {Pool:cup,Username:email}
    let cu=  new cog.CognitoUser(cu_data)
    let detail = new cog.AuthenticationDetails({Username:email,Password:password})
    if(newphone){
    cu.authenticateUser(detail,{
        onSuccess: (result) => {
            //console.log("cu getSignInUserSession()",cu.getSignInUserSession())
            
            cu.getAttributeVerificationCode('email',{
                onSuccess:(success)=>{
                    console.log("success")
                },
                onFailure:(err)=>{
                    res.status(403).json(err.message)
                },
                inputVerificationCode:(data:string)=>{
                    rl.prompt()
                    rl.on('line',(w)=>{
                        console.log('enter code:')
                        let atr:cog.ICognitoUserAttributeData[] = [{Name:'phone_number',Value:`+1${newphone}`}]
                        cu.verifyAttribute('email',w,{
                            onSuccess(success) {
                                cu.updateAttributes(atr,(err,result)=>{
                                    if(err) 
                                        return res.status(406).json(err.message)
                                    console.log("atr update",result)
                                    rl.close()
                                    return res.status(200).json(result)
                                })
                            },
                            onFailure(err) {
                                rl.prompt()
                            },
                        })
                       
                    }) 
                    console.log('vertify pending',data)
                }
            })
            
            //return res.status(200).json({result})
        },
        onFailure: async (err) => {
            console.log("mesage",err.message)
            if((err.message as string).indexOf("Incorrect") >=0)
                return res.status(402).json(`err ${err}`);
            
            if((err.message as string).indexOf("not confirmed") >=0){
                let u = await cip.adminGetUser({Username:email,UserPoolId:userpoolid})
                if(u.UserStatus == "UNCONFIRMED"){
                    cip.resendConfirmationCode({Username:email,ClientId})
                    let exist =false
                    while(!exist){
                        const code:string = await new Promise((resolve,reject)=>{
                            rl.question('confirmation: ',(ans)=>{resolve(ans)})
                        })
                        console.log('code',code,exist)
                        cu.confirmRegistration(code,true,(err,result)=>{
                            if(err)
                                exist=false
                            else{
                                exist=true
                            }
                        })        
                    }  
                    console.log("confirmed baby")
            return res.status(402).json(`err ${err}`);
        }   }   } 
    } )
    }
    else if(newpass){
        cu.forgotPassword({onSuccess:()=>{
            console.log('success pass')
        },
        onFailure:(e)=>{res.status(403).json(`pass err ${e.message}`)},
        inputVerificationCode:(data)=>{
            rl.prompt()
            console.log('enter code:')
            rl.on('line',(w)=>{
                console.log('enter code:')
                cu.confirmPassword(w,newpass,{
                    onSuccess:(success)=>{
                        console.log("pass updated",success)
                        rl.close()
                        return res.status(200).json(success)
                    },
                    onFailure:(e)=>{rl.prompt()}
                })
            })

            console.log('vertify pending',data)
        },
        })
    
        
    }
    }catch(e){
        return res.status(403).json(e);
    }
})
app.get('/token',(req: Request, res: Response)=>{
    let v=  crypto.randomBytes(5).toString('hex')
    res.json(v)

})
app.get('/token2',(req: Request, res: Response)=>{
    let v=  crypto.randomBytes(1).toString('hex')
    res.json(v)

})
app.use('/hash',express.raw({ limit:'1gb',type: 'application/octet-stream' }))
app.post('/hash',(req: Request, res: Response)=>{
    //console.log("hash is",req.body)
    const newFileHash = crypto.createHash('SHA-256').update(req.body).digest('hex');
    console.log("hash",newFileHash)
    res.json(newFileHash)
})


const table1 = 'good_friend'
const table2 = 'chat_friend'
const bucket1= 'friend-chat'
app.get('/test/s3',async (req: Request, res: Response)=>{
    const {folder,name}=req.body
    try{
    const s =await s3.getObject({Bucket:bucket1,Key:`${folder}/${name}`})
    res.json(s)
    }catch(e){
        res.status(402).json(`${e.message}`)
    }
})
app.get('/test/s31',async (req: Request, res: Response)=>{
    const {folder,name}=req.body
    try{
    const s =await getSignedUrl(s3,new GetObjectCommand({Bucket:bucket1,Key:`${folder}/e.png`}))
    res.json(s)
    }catch(e){
        res.status(402).json(`${e.message}`)
    }
})



app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});


// let users2 = users.Users.map(u=>{
//     let map = {}
//     for(let att of u.Attributes){
//         map[att.Name] = att.Value
//     }
//     return map
// } )
// let user = users2.find(u=>u['email']==email)
// if(user){
//     console.log("my user",user)
//     if(user['email_verified']=='false')
//         ses.verifyEmailAddress({EmailAddress:email})
    
// }





/////
const temperature =0.4
const model = new openi.ChatOpenAI({
    modelName: "gpt-4o-mini",
    temperature,
    apiKey:open,maxTokens:2500
  });

app.post('/ai/',async (req: Request, res: Response) => {
    try{
    const v = [{name:'k',message:'can you explain why you submit homework late?'},{name:'m',message:'i am sorry because...'} ]
    const v1 = req.body
    const {to,from,ai_select,from_des} = req.query 
    console.log(to,v1.length)
    const c = v1.map(item => new mes.HumanMessage(`${item.firstname} ${item.lastname}: ${item.message}`))
    let template:prom.ChatPromptTemplate = null
    if(ai_select=="2" && from_des){
        console.log('temple2')
        template = prom.ChatPromptTemplate.fromMessages([
            ['system','analyzing this chat:'],...c,
            ['system',`Based on the chat context, suggest 3 options of a next good message person name ${from} could response toward name ${to}.Each message is seperate \n`]
            ,['system',`Chat message is just precontext, coordinate each reponse of person name ${from} with main purpose:${from_des}`]
            ]);
    }else{
        template = prom.ChatPromptTemplate.fromMessages([
            ['system','analyzing this chat:'],...c,
            ['system',`Based on the chat context, suggest 3 options of a next good message person name ${from} could response toward name ${to}.Each message is seperate \n`]
        
            ]);
    }


    let chain =  template.pipe(model)
    const result =await chain.invoke({}) 

    const result1 = (result.content as string).split('\n') 
    console.log(parse1(result1))
    res.json({content:parse1(result1),content_ori:result.content,result:result.response_metadata})
    }catch(e){
        res.status(402).json({message:e.message,name:e?.name})
    }
    
})
const parse1 = (mes:string[]):string[]=>{
    let result2 = mes.filter(sen=>{
        let w = sen.replace(/[\"\n]/g,'').trim()
        if(w?.length)
            return w
        else 
            return false
    }) 
    result2  = result2.map(sen=>sen.replace(/[\"\n]/g,'').trim())
    console.log("result2",result2)
    let idx = result2.map(sen=>{
        return sen.search(/[\/.\n:-]/)
    }) 
    let result3 = []
    for(let i=0;i<result2.length;i++){
        let count = 0
        for(let y of result2[i].substring(0,idx[i]+1)){
            if(y== " ")
                count += 1 
        }
        if(count <=1)
            result3.push(result2[i].substring(idx[i]+1).trim())
        else  
            result3.push(result2[i].trim())
    }
    return result3
}