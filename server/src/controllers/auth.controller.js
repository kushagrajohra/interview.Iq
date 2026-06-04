// what this files does 
//. user se email or username ayega hume check karna h authenticates user h ya nhi 
/// req.body se access karlo agar already existed h toh thik
// agar nhi h db me toh user create kardo

import { User } from "../models/user.model.js";
import { tokens } from "../utils/tokens.js";

export const googleAuth = async(req , res)=>{
   try {
   
     const {name , email} = req.body;
     let user = await User.findOne({email});
     if(!user){
        console.log("yaha nhi ");
         user= User.create({
             name:name ,
             email : email
         })
     }
 
     let token = await tokens(user._id);
     return res
     .status(200)
     .cookie("token" , token ,{
         httpOnly :true,
        secure : false,
         sameSite : "strict" ,
        maxAge : 7*24*60*60*1000
     })
     .json(
         user
     )
   } catch (error) {
    return res
         .status(500)
         .json(
        {message : `google sign up error ${error}` }
    )
   }




}

export const logout = async(req,res)=>{
    // log out me user sirf logout button click karega 
    // ab pehle toh dekho already login h means token ?
    // phir user ki information nikalenge from middleware req.user
    // ab uski cookies delete kardo 

    try {
        await res.clearCookie("token")
        return res.status(200)
                  .json(
                    {message:`log out succesfully`}
                  )
    } catch (error) {
        return res
         .status(500)
         .json(
        {message : `log out error ${error}` }
    )
    }

}