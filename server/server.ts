import express,{Response,Request} from 'express'
import cors from 'cors'
import cog,{CognitoUserAttribute} from 'amazon-cognito-identity-js'
import {CognitoIdentityProvider, GetUserCommandInput} from '@aws-sdk/client-cognito-identity-provider'
import {SES} from '@aws-sdk/client-ses'
import {DynamoDB} from '@aws-sdk/client-dynamodb'
import {DynamoDBDocument} from '@aws-sdk/lib-dynamodb'
import * as readline from 'readline';
import crypto from 'crypto'
const app = express();
const PORT = 3080
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const cip = new CognitoIdentityProvider({region:'us-east-1'})   

const userpoolid = "us-east-1_fz9Xqf1sq"
let cup = new cog.CognitoUserPool({ClientId:"t610eakl7nroij3d8r5sd0m25",UserPoolId:userpoolid})
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });


app.post('/test/signup', (req: Request, res: Response) => {
    const {email,phone,password} = req.body
    

    if(email && parseInt(phone) && password){
        console.log("hi")
        const atr = [new CognitoUserAttribute({Name:"preferred_username",Value:"hi"}), 
            new CognitoUserAttribute({Name:"phone_number",Value:`+1${phone}`}),
            new CognitoUserAttribute({Name:"email",Value:email}),
        ] 
        let cu_data = {Pool:cup,Username:email}
        let cu=  new cog.CognitoUser(cu_data)
        
        cup.signUp(email,password,atr,[],async (err,result)=>{
            if(err){
                return res.status(403).json(`err ${err}`);}
    
            return res.status(200).json({session:result.user.getSignInUserSession()})
           
        })    
    }else
        return res.status(403).json("no good");
    
});

app.post('/test/reau',async (req: Request, res: Response)=>{
    const {email } = req.body
    try{
    const code = await cip.resendConfirmationCode({ClientId:"t610eakl7nroij3d8r5sd0m25",Username:email})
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
                    cip.resendConfirmationCode({Username:email,ClientId:"t610eakl7nroij3d8r5sd0m25"})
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
app.get('/test/prompt',async (req: Request, res: Response)=>{
    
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