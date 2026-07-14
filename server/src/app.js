import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRoute  from "./routes/auth.route.js";
import userRoute from "./routes/user.route.js";
import interviewRoute from "./routes/interview.route.js";
import paymentRouter from "./routes/payment.route.js";

 const app = express();


  app.use(cookieParser());
  
  app.use(cors({
    origin: process.env.CORS_ORIGIN || "https://prepmind-client.onrender.com" ,
    //. origin mtlb aise domain jaha se humare server ko request aayegi aur hum us domain ko allow karna chahte h apne server ke sath interact karne ke liye
    credentials:true,
    // credentials:true mtlb aise requests jisme cookies ya authentication headers hote h unhe allow karna chahte h hum apne server ke sath interact karne ke liye
    methods:["GET" , "POST" , "PUT" , "DELETE" , "OPTIONS"]
}))

 app.use(express.json({
    limit:"16kb"
 }));
 app.use(express.urlencoded({extended:true, limit:"16kb"}));
 //app.use(express.static("public"))
 app.use(express.static("public"));
 app.post("/test-me", (req, res) => {
    res.status(200).json({ message: "Hello from the server! Code works!" });
});
  app.use("/api/auth", authRoute);
  app.use("/api/user", userRoute);
  app.use("/api/interview", interviewRoute);
  app.use("/api/payment",paymentRouter);
 export { app } ;



 // express ka kaam h frontend se req ko manage karna 
 // ab server ko chalu karenge through express 
 // or ab joh data ata h woh express ko smjh nhi ate toh usko midddle ware lagane pdte h by using app.use()
 // so that express can undertsnd the data 
 // like url json 
 // ab konse origign ke user ko allow karna h yeh bhi toh dekho toh uske liye cors lagega usme bta dena kon konse origin se ari request 
 // ab dekho agar req me koi photo ya file mangi toh files ko alag se store karlo or app.use(express.sstatic()) se usko bta denge konse folder me h ki agar koi yeh file chahiye toh direct dedo no nned to make a route fro each file but the file name should be matched 



