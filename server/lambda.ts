import {ApiGatewayManagementApi,ApiGatewayManagementApiClient,PostToConnectionCommand} from '@aws-sdk/client-apigatewaymanagementapi'
import {DynamoDB} from '@aws-sdk/client-dynamodb'
import {DynamoDBDocument} from '@aws-sdk/lib-dynamodb'
let endpoint =  "https://fqi4gyhzg0.execute-api.us-east-1.amazonaws.com/production"
let client = new ApiGatewayManagementApiClient({region:'us-east-1',endpoint:endpoint})
let dbb = new DynamoDB({region:'us-east-1'})
let db  = DynamoDBDocument.from(dbb)
let names = {}

let table1 = 'good_friend'

const sendOne =async (id,body)=>{
   await client.send(new PostToConnectionCommand({ConnectionId:id,Data:JSON.stringify(body)})).catch((e)=>console.log('error is',e.name,e.message))
}
const sendAll =async (ids,body)=>{
  for(let id of ids){
      if(id) 
         sendOne(id,body)
  }
}

export const handler = async function (event, context) {
   console.log('event is', event)
   if(event?.requestContext){
      let connectionId = event.requestContext?.connectionId;
      let rk =  event?.requestContext?.routeKey
      let body = typeof event?.body == 'string'?JSON.parse(event.body):JSON.parse('{}')
      
      if(rk  == 'setName'){
         await db.update({
            TableName: table1,
            Key: {a: body.sub,b:"0"},
            UpdateExpression: "SET #data = if_not_exists(#data,:ar)",
            ExpressionAttributeNames: { "#data": "data" },
            ExpressionAttributeValues: { ":ar": ["",""]}
          });
         await db.update({
         TableName: table1,
         Key: {a: body.sub,b:"0"},
         UpdateExpression: "SET #data[0]=:connectionId, #data[1]=:status, Username=:Username ,firstname=:firstname, lastname=:lastname",
         ExpressionAttributeNames: { "#data": "data"},
         ExpressionAttributeValues: {":connectionId":connectionId,":Username":body?.Username,":status":"on",':firstname':body?.firstname,':lastname':body?.lastname}  
         })
        
         console.log('setName 2')
         const result = await db.scan({
            TableName: table1,
            FilterExpression:'attribute_exists(#data)', //work
            ProjectionExpression:"#data",
            ExpressionAttributeNames:{'#data':'data'}
          });
        
         let keys = result.Items?.map(v=>v.data[0]!=connectionId && v.data[1]!='off'?v.data[0]:null) // get connection_ids except itself
         console.log('setName 3',keys)
         sendAll(keys,{message:`${body.firstname} ${body.lastname} is online`,sub:body?.sub,action:body?.action}) // send message of new user to saved connection_ids
      }
      else if(rk =='$disconnect'){
         console.log('disconnect')
         const v = await db.scan({
            TableName:table1,
            FilterExpression:"#data[0]=:connectionId",
            ExpressionAttributeNames: { "#data": "data"},
            ExpressionAttributeValues: {":connectionId":connectionId} 
         })
         console.log('disconnect', v?.Count)
         const users = await db.scan({
            TableName: table1,
            FilterExpression:'attribute_exists(#data)', //work
            ExpressionAttributeNames:{'#data':'data'}
          });
         if(v.Count){
            await db.update({
                TableName:table1,
                Key: {a:v.Items[0]?.a,b:"0"},
                UpdateExpression:"SET #data[1]=:v",
                ExpressionAttributeNames: { "#data": "data"},
                ExpressionAttributeValues: {":v":"off"} 
             })  

            let keys = users.Items?.filter(v=>v.data[0]!=connectionId && v.data[1]!='off')
            console.log('disconnect11', keys) 
            sendAll(keys,{message: `${v?.Items[0]?.firstname} ${v?.Items[0]?.lastname} is offline`,sub:v.Items[0]?.a,action:'$disconnect'})
            console.log('$disconnect end')
         }
         
      }
   }
   else if(event?.context ){
      let rk =  event.context.routeKey
      let connectionId = event.context.connectionId 
      let body = event.body
      
      body.requestId =  event.context.request_id
      if(rk == 'sendPrivate'){   
         console.log('sp2')
          const user_to = await db.get({TableName:table1,
            Key:{a:body?.to_sub,b:'0'},
          })
          if(user_to && user_to.Item?.data && user_to.Item?.data[1] != 'off')
            sendOne(user_to.Item?.data[0],body)
      }
      // else if(names[connectionId] && rk == 'sendPrivate'){
      //   let en = Object.entries(names).find(([k,v])=>v[0]==body?.to?true :false)
      //   let to = en ? en[0] :null
      //   console.log('sendPrivate',en)
      //   to && sendOne(to,{from_name:names[connectionId][1],from_id:names[connectionId][0],to:en[1][0],message:body?.message})
      // }
   }
   console.log('event--')
   return {
     body:JSON.stringify(event),
    statusCode:200, 
     headers: {
     "Access-Control-Allow-Origin":"*"
    } 
  } 

}