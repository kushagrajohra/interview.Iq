// tokens generate karna h 
// jwt kar dega woh toh 
//.  jwt.generateacccesstoken({
//    information , key , expiry     })

import jwt from "jsonwebtoken";
const tokens = async(userid)=>{
   try {
    return jwt.sign(
     { userid },
     process.env.JWT_SECRET,
     {expiresIn : "7d"} )
    
   } catch (error) {
    console.log("error in gerenerating token token.js " , error);
   }
    
 }
export { tokens };