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
//.   http://localhost:5173/
// http://localhost:5173/






   // 6:28
   // at time of production we need to change cookie as secure :true it is in auth.controller.js
   /// cors origin change 
   // you reduce credit just after generating questions
   // noOfque in calculating final score that score change problem 
   // average score in last 5 interview or the trend of score in prev interviews 
   // graph of prev interviews 
   //. pagination 
   //. advice from ai not on the basis os score (not fix its dynamic)
   // refresh of giving 100 tokens after 2 days
   // comparison with other model why this is better 
   // pricing model where a customer can use unlimited times for sone period of time 
   // if user buys 5 times then we give some extra free credits 
   // filter out reports based on roles to get more clarity about our performance based on roles
 // 2 different difficulty based on intern full time or about different packages 
  // gd
  // feedback ke baad time or do and next question depends on current question
  // let say time finish and you have submitted just on time so no feedback (change this )
 // real person ko join kara do and check tab change or any cheating chances 






 // user ko default kar diya change 



   //. 28

   // import React from "react";
  //  function Home(){
  //      return (
  //          <div>
   
  //          </div>
  //      )
  //  }
  //  export default Home


  // pbm 
  // 1 what if user answer fails and score reduces significantly 
  // 2 getvoices in setup2 of interview page does not load and your page stays silent instead od speaking the question use browser in built notification bell(event listener) i.e onVoiceChanged() this triggers means now voices load so now find the voice and attach it to your speak object
  // 3 does not stop the mic when speaking so 