import mongoose   from "mongoose";
import { DB_NAME } from "../constant.js";
  const connectDB = async()=>{
    try{
    const connectionInstance = await mongoose.connect(`${process.env.MONGO_URI}/${DB_NAME}`);
    console.log(` DB connected succesfully ${connectionInstance.connection.host}`);
        

    } catch(error){
        console.log("error in connecting db",error);
        process.exit(1);
    }
 }
 export default connectDB;
 //export const connectDb = 