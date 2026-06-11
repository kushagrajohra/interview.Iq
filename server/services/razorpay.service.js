import dotenv from "dotenv";
dotenv.config()

// agar env vari use kar rhe ho its good to impor and config dot env file 

import Razorpay from "razorpay";

// ab razorpay ka instance bnalo and every instance need 2 things secret and key 
//for instance new razorpay() 
  const razorpay=new Razorpay({
    key_id:process.env.RAZORPAY_KEY_ID,
    key_secret:process.env.RAZORPAY_KEY_SECRET
  });

  // yeh instance ko export kardo
  export default razorpay;
