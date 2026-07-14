
import React from 'react'
import { BsRobot } from "react-icons/bs";
import { IoSparkles } from "react-icons/io5";
import { motion } from "motion/react"
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup } from 'firebase/auth';
import { auth, provider } from '../utils/firebase';
import axios from 'axios';
import { ServerUrl } from '../App';
import { useDispatch } from 'react-redux';
import { setUserData } from '../redux/userSlice';
function Auth({isModel = false}) {
    const dispatch = useDispatch()

    const handleGoogleAuth = async () => {
        try {
            const response = await signInWithPopup(auth,provider)
            let User = response.user
            let name = User.displayName
            let email = User.email
            const result = await axios.post(ServerUrl + "/api/auth/google" , {name , email} , {withCredentials:true})
            dispatch(setUserData(result.data))
            


            
        } catch (error) {
            console.log(error)
              dispatch(setUserData(null))
        }
    }
  return (
    <div className={`
      w-full 
      ${isModel ? "py-4" : "min-h-screen bg-[#f3f3f3] flex items-center justify-center px-6 py-20"}
    `}>
        <motion.div 
        initial={{opacity:0 , y:-40}} 
        animate={{opacity:1 , y:0}} 
        transition={{duration:1.05}}
        className={`
        w-full 
        ${isModel ? "max-w-md p-8 rounded-3xl" : "max-w-lg p-12 rounded-[32px]"}
        bg-white shadow-2xl border border-gray-200
      `}>
            <div className='flex items-center justify-center gap-3 mb-6'>
                <div className='bg-black text-white p-2 rounded-lg'>
                    <BsRobot size={18}/>

                </div>
                <h2 className='font-semibold text-lg'>InterviewIQ.AI</h2>
            </div>

            <h1 className='text-2xl md:text-3xl font-semibold text-center leading-snug mb-4'>
                Continue with
                <span className='bg-green-100 text-green-600 px-3 py-1 rounded-full inline-flex items-center gap-2'>
                    <IoSparkles size={16}/>
                    AI Smart Interview

                </span>
            </h1>

            <p className='text-gray-500 text-center text-sm md:text-base leading-relaxed mb-8'>
                Sign in to start AI-powered mock interviews,
        track your progress, and unlock detailed performance insights.
            </p>


            <motion.button 
            onClick={handleGoogleAuth}
            whileHover={{opacity:0.9 , scale:1.03}}
            whileTap={{opacity:1 , scale:0.98}}
            className='w-full flex items-center justify-center gap-3 py-3 bg-black text-white rounded-full shadow-md '>
                <FcGoogle size={20}/>
                Continue with Google

   
            </motion.button>
        </motion.div>

      
    </div>
  )
}

export default Auth


// why we need firebase in our project ?
// ab hum user se name or email leke db me search karte the or agar woh logged out h toh wapis login karke usko cookies de dete the so thta woh uski id se apna app use kar ske 
// but only email and name is not sufficient bcz agar kisi ko pta chala toh woh bhi tumhari id login kar lega (hackker)
// so either we use password ki jab bhi user ko login de or tokens bnaye uske liye usse pehle password check karna 
// but this password method se bhu jyadasecure h google authentication bcz password ho skta h hacker lele humne agar proper password nhi bnaaya but google ne bhot secure security way bnaye h or woh services hum use karenge 
// ab to verify karne ke liye ki joh name or email dala h jisne woh genuine user h koi or uska name or yeh email use nhi kar ra hum gmail use karenge kyuki tumhari gmail tumhare pass hi hogig toh ab tum gmail se login karoge toh mtlb tum verified user ho
// or firebase tumko allow karega or google se reponse ayega name or email ab yeh name or email google ne bheja h mtln tumhari gmail se mtlb tum verified ho toh yeh name se DB me search karna 


// function Auth({isModel = false}) yeh humne function bnaya ans we are using isModel as a PROP its default value is false 
// we need googleAuth multiple times ek /auth pe 
// or ek ho skta h apan user ki cookies dead ho gyi bich me toh user app chala hi rha h or yeh hua toh ab agar woh buy credit let say click karega toh humko wapis se usko identify karna pdega bcz server ke pass user ki infor hi nhi rahi 
// toh hum ek pop up window layenge or usme yeh auth wapis rakhenge ab same kaam karna h isliye hum iska use multiple times kar re we are at same page just a pop up appears
// second way ki jese hi pta chala ki tokens expire toh usko /auth pe bhej do but not a good way bcz tum usko dusre page par bhej rhe ho user experience bekar rehta h

