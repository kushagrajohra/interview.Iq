import isAuth from "../middleware/isAuth.js";
import {User} from "../models/user.model.js";

const getCurrentUser = async(req,res)=>{
    try {
        // isAuth ne check kar liya hoga ab userid nikal lo req.userId se 
        const userId = req.userId;
       const user = await User.findById(userId);
       if(!user){
         return res.status(400).json({message : "any problem in searching user in db "});
       }
       return res.status(200).json(user);
    } catch (error) {
         return res.status(400).json({message :`failed to get current user ${error}`});
     }
}
export {getCurrentUser};