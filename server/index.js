import connectDB  from "./src/db/index.js";
import dotenv from "dotenv";
dotenv.config();
import { app } from "./src/app.js";

// process.env
     connectDB()
   .then(()=>{
     console.log("db connected succesfully");
     app.listen(process.env.PORT , ()=>{
        console.log(` server is running on port ${process.env.PORT}`);
     })
   })
   .catch((error)=>{
     console.log("error in connecting db index.js in src" , error);
   })

   // 6:28