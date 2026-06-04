// dekho humara project me ai toh use hoga hi but ai se related jo code hoga usko alag se rakhna chahiye taki project organized rahe toh uske liye hum ek folder banayenge services ke naam se aur usme openRouter.service.js file banayenge jisme hum open router se related code rakhenge
// open router se related code mtlb ai se related code jisme hum open router ke through ai se baat karenge aur uske response ko handle karenge
// ab dekho ai ka use toh karna h project me but how 
// isiye open router use kar skte h 
// yeh kya karega ki rather hum sare ai models joh hum use karna chahte h woh alag se likhe usse better h yeh openRouter use karo yeh kya karega tum joh bhi request doge woh sar ai model ko bhejega unke reponse collect karega or phir que joh ai model bnayenge unko wapis user ko bhej dega 
// this openrouter is like a bridge joh tumhare server ko or ai models ko connect karta h 
//
// hum har ek model se separately bhi response le skte h but hume phir uss model se commmunicat karne wai api likhna pdega or unki SDK use karni pdegi but agar hum open router use krte h toh hume sirf open router ke sath communicate karna pdega or woh apne aap ai model se communicate krke response de dega
// or problem h  ki agar hum har ai model ke liye alag se api banayenge toh code bahut zyada complex ho jayega or maintain karna mushkil ho jayega toh isliye open router use karna better h

import axios from "axios";



export const askAi = async (messages)=>{
  try{
    if(!messages ||!Array.isArray(messages)|| messages.length===0){
        throw new Error("messages arrray is empty");
    }
    const response = await axios.post("https://openrouter.ai/api/v1/chat/completions" ,
         {
        model : "openai/gpt-4o-mini",
        messages: messages } ,
     
      { headers: {
    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
    'Content-Type': 'application/json',
      }},
    );
    
    const content = response?.data?.choices?.[0]?.message?.content;

    if(!content || !content.trim()) {
        throw new Error("AI retuned empty response");
  }
     return content

  } catch(error){
      console.error("open router error" , error.response?.data || error.message);
      throw new Error("openRouter API error");
    }
}