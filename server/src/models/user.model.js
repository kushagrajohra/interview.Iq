import mongoose , { Schema } from "mongoose";

const userSchema = new Schema({

    name :{
        type: String,
        require : true
    } ,
    email :{
        type : String,
        require : true ,
        unique : true
    } ,
     credits : {
        type : Number,
        default :100
    }
      

},{timestamps : true});

export const User = mongoose.model("User",userSchema);