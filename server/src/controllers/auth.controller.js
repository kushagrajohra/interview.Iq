// what this files does 
//. user se email or username ayega hume check karna h authenticates user h ya nhi 
/// req.body se access karlo agar already existed h toh thik
// agar nhi h db me toh user create kardo

import { User } from "../models/user.model.js";
import { tokens } from "../utils/tokens.js";
// user registration and logout and check it is valid or not all is handled by Auth in our code

export const googleAuth = async(req , res)=>{
   try {
       console.log("here check aae ho");
   
     const {name , email} = req.body;
     
     let user = await User.findOne({email});
     // here is user does not send an email then mongoose throw an error and that will be catch by catch block
     if(!user){
      // user hi nhi h Db me and mongoose had return null for .findone query 
         user=await  User.create({
             name:name ,
             email : email
         })
     }
   
     let token = await tokens(user._id);
      console.log("here check aae ho");
      res.cookie("token" , token ,{
         httpOnly :true,// This ensures that the cookie cannot be accessed or read by client-side(user)
        secure : true,
         sameSite : "none" ,// for browser ->your destination site or the site currently you are at if matches then only send cookies with this http request else remove cookies from this requestand server reject this request as unauthorised request 
        maxAge : 7 * 24 * 60 * 60 * 1000 // this means the expiry date of cookie at browser after 7 days browser delete it 
     })
     return res.status(200).json(user);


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