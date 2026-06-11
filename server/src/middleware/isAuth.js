// authentication middleware
// access token h ya nhi
// login h ya nhi 
// password matching 

// cookies -> accessToken(header , payload , signature )
// try catch bcz of jwt.decode(accessToken , acessstoken secret)
// user ko find out kar re from cookies(acessToken ) req.body 

import jwt from "jsonwebtoken" ;
import { User } from "../models/user.model.js";
const isAuth = async(req, res , next)=>{

   try{
     let {token} = req.cookies;

     if(!token){
      // logout h ya registeration not done yet
        return res.status(400).json({message:"user does not have a token"});
     }
     // tokens h but may be possible it is a hacker or a expiredtoken and this is handled by jwt.verify()
    const verifyToken = jwt.verify(token,process.env.JWT_SECRET);

    if(!verifyToken){
      // either it is expired or unauthorized request 
        return res.status(400).json({message:"user does not have a valid token "});
    }
    // you will need userid in future so we have extract userId from our accesstoken and 
    // store in req object
    //. req is an object {userid:}
    // in future whener you need userId you can take from req.userId or if any information taken from fronend 
    
  req.userId= verifyToken.userid;
  next();
   } catch(error){
        return res.status(400).json({message:`isAuth error ${error}`});
   }
}
export default isAuth;


// ek middleware h
// current user find karenge need ? no idea
// how ?
// let say user ne koi data nhi bheja then proceed
// so to acccess user in db we need something so we can search 
// if user is login the its token is present in cookies.token 
// now we have to check is user ki cookie se token joh mila h woh match kar rha h ya nhi 
// jwt.verify does 2 thing 1st check apne user ki hi cookie h 2nd is agar apni cookie h toh expired toh nhi hua hena 
//.  ab yeh wala middleware use kar skte ho yeh kam kar dega or phir userId ko acces ke liye req.userId me check kar lenge 
