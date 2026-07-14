




   import React from 'react'
   import maleVideo from "../assets/videos/male-ai.mp4"
   import femaleVideo from "../assets/videos/female-ai.mp4"
   import Timer from './Timer'
   import { motion } from "motion/react"
   import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";
   import { useState } from 'react'
   import { useRef } from 'react'
   import { useEffect } from 'react'
   import axios from "axios"
   import { ServerUrl } from '../App'
   import { BsArrowRight } from 'react-icons/bs'
   
   function Step2Interview({ interviewData, onFinish }) {
     const { interviewId, questions, userName } = interviewData;
     const [isIntroPhase, setIsIntroPhase] = useState(true);
   
     const [isMicOn, setIsMicOn] = useState(true);// apna mic ki baat hori
     const recognitionRef = useRef(null);
     const [isAIPlaying, setIsAIPlaying] = useState(false);
   
     const [currentIndex, setCurrentIndex] = useState(0);
     const [answer, setAnswer] = useState("");
     const [feedback, setFeedback] = useState("");
     const [timeLeft, setTimeLeft] = useState(
       questions[0]?.timeLimit || 60
     );
     const [selectedVoice, setSelectedVoice] = useState(null);
     const [isSubmitting, setIsSubmitting] = useState(false);
     const [voiceGender, setVoiceGender] = useState("female");
     const [subtitle, setSubtitle] = useState("");
   
   
     const videoRef = useRef(null);
   
     const currentQuestion = questions[currentIndex];
   
   
     useEffect(() => {
       const loadVoices = () => {
         const voices = window.speechSynthesis.getVoices();
         if (!voices.length) return;
   
         // Try known female voices first
         const femaleVoice =
           voices.find(v =>
             v.name.toLowerCase().includes("zira") ||
             v.name.toLowerCase().includes("samantha") ||
             v.name.toLowerCase().includes("female")
           );
   
         if (femaleVoice) {
           setSelectedVoice(femaleVoice);
           setVoiceGender("female");
           return;
         }
   
         // Try known male voices
         const maleVoice =
           voices.find(v =>
             v.name.toLowerCase().includes("david") ||
             v.name.toLowerCase().includes("mark") ||
             v.name.toLowerCase().includes("male")
           );
   
         if (maleVoice) {
           setSelectedVoice(maleVoice);
           setVoiceGender("male");
           return;
         }
   
         // Fallback: first voice (assume female)
         setSelectedVoice(voices[0]);
         setVoiceGender("female");
       };
   
       loadVoices();
       window.speechSynthesis.onvoiceschanged = loadVoices;
   
     }, [])
   
     const videoSource = voiceGender === "male" ? maleVideo : femaleVideo;
   
   
     /* ---------------- SPEAK FUNCTION ---------------- */
     const speakText = (text) => {
       return new Promise((resolve) => {
         if (!window.speechSynthesis || !selectedVoice) {
           resolve();
           return;
         }
   
         window.speechSynthesis.cancel();// for safety what if any other text object is already given speechSynthesis delete that and whaterver i will give now speak that text object
   
         // Add natural pauses after commas and periods
         const humanText = text
           .replace(/,/g, ", ... ")
           .replace(/\./g, ". ... ");
   
         const utterance = new SpeechSynthesisUtterance(humanText);
         // create a speech text object
   
         utterance.voice = selectedVoice;
   
         // Human-like pacing
         utterance.rate = 0.92;     // slightly slower than normal
         utterance.pitch = 1.05;    // small warmth
         utterance.volume = 1;
   
         utterance.onstart = () => {
           setIsAIPlaying(true);
           stopMic()
           videoRef.current?.play();
         };
         // this onstart is inbuilt method present in speech text object but it is empty 
         // this method is run automatically whenever browser is going to start speaking 
         // we can write the instructions there that whener browser starts speaking do this 
   
   
         utterance.onend = () => {
           videoRef.current?.pause();
           videoRef.current.currentTime = 0;
           setIsAIPlaying(false);
   
   
   
           if (isMicOn) {
             startMic();
           }
           setTimeout(() => {
             setSubtitle("");
             resolve();
           }, 300);
         };
   
   
         setSubtitle(text);
   
         window.speechSynthesis.speak(utterance);
       });
     };
   
   
     useEffect(() => {
       if (!selectedVoice) {
         return;
       }
       const runIntro = async () => {
         if (isIntroPhase) {
           await speakText(
             `Hi ${userName}, it's great to meet you today. I hope you're feeling confident and ready.`
           );
   
           await speakText(
             "I'll ask you a few questions. Just answer naturally, and take your time. Let's begin."
           );
   
           setIsIntroPhase(false)
         } else if (currentQuestion) {
           await new Promise(r => setTimeout(r, 800));
   
           // If last question (hard level)
           if (currentIndex === questions.length - 1) {
             await speakText("Alright, this one might be a bit more challenging.");
           }
   
           await speakText(currentQuestion.question);
   
           if (isMicOn) {
             startMic();
           }
         }
   
       }
   
       runIntro()
   
   
     }, [selectedVoice, isIntroPhase, currentIndex])
   
   
   
     useEffect(() => {
       if (isIntroPhase) return;
       if (!currentQuestion) return;
       
       const timer = setInterval(() => {
         setTimeLeft((prev) => {
           if (prev <= 1) {
             clearInterval(timer)
             return 0;
           }
           return prev - 1
   
         })
       }, 1000);
   
       return () => clearInterval(timer)
   
     }, [isIntroPhase, currentIndex])
   
     useEffect(() => {
     if (!isIntroPhase && currentQuestion) {
       setTimeLeft(currentQuestion.timeLimit || 60);
     }
   }, [currentIndex]);
   
   
     useEffect(() => {
       if (!("webkitSpeechRecognition" in window)) return;
   
       const recognition = new window.webkitSpeechRecognition();
       recognition.lang = "en-US";
       recognition.continuous = true;
       recognition.interimResults = false;
   // this on result is already present in an mic instance i.e recognition but it is empty now
   // the browser takes a chunk of data analyze and transcipt created and we are storing it
   // what is this event ->whenver browser processed the chunk of data it run the .onresult function and pass the data object here we are representing it as event
   // now to get the text event.results[event.results.length - 1][0].transcript;
       recognition.onresult = (event) => {
         const transcript =
           event.results[event.results.length - 1][0].transcript;
   
         setAnswer((prev) => prev + " " + transcript);
       };
   
       recognitionRef.current = recognition;
   
     }, []);
   
   
     const startMic = () => {
       if (recognitionRef.current && !isAIPlaying) {
         try {
           recognitionRef.current.start();
         } catch { }
       }
     };
   
     const stopMic = () => {
       if (recognitionRef.current) {
         recognitionRef.current.stop();
       }
     };
     const toggleMic = () => {
       if (isMicOn) {
         stopMic();
       } else {
         startMic();
       }
       setIsMicOn(!isMicOn);
     };
   
   
     const submitAnswer = async () => {
       if (isSubmitting) return;
       stopMic()
       setIsSubmitting(true)
   
       try {                                                   
         const result = await axios.post(ServerUrl + "/api/interview/submit-answer", {
           interviewId,
           questionIndex: currentIndex,
           answer,
           timeTaken:
             currentQuestion.timeLimit - timeLeft,
         } , {withCredentials:true})
   
         setFeedback(result.data.feedback)
         speakText(result.data.feedback)
         setIsSubmitting(false)
       } catch (error) {
   console.log(error)
   setIsSubmitting(false)
       }
     }
   
     const handleNext =async () => {
       setAnswer("");
       setFeedback("");
   
       if (currentIndex + 1 >= questions.length) {
         finishInterview();
         return;
       }
   
       await speakText("Alright, let's move to the next question.");
   
       setCurrentIndex(currentIndex + 1);
       setTimeout(() => {
         if (isMicOn) startMic();
       }, 500);
   
      
     }
   
     const finishInterview = async () => {
       stopMic()
       setIsMicOn(false)
       try {
         const result = await axios.post(ServerUrl+ "/api/interview/finish" , { interviewId} , {withCredentials:true})
   
         console.log(result.data)
         onFinish(result.data)
       } catch (error) {
         console.log(error)
       }
     }
   
   
      useEffect(() => {
       if (isIntroPhase) return;
       if (!currentQuestion) return;
   
       if (timeLeft === 0 && !isSubmitting && !feedback) {
         submitAnswer()
       }
     }, [timeLeft]);
   
     useEffect(() => {
       return () => {
         if (recognitionRef.current) {
           recognitionRef.current.stop();
           recognitionRef.current.abort();
         }
   
         window.speechSynthesis.cancel();
       };
     }, []);
     // dekho yeh uper wala useEffect just after UI draw execute toh hoga but woh andara return{} se yeh likha h yeh ,yeh bolega ko ki isko apni memory me store karlo and exexute tab karna jab yeh step2 wala page die hoga mtlb jab step 3 par jaoge 
     // working -> react draw UI and ignore useEffect 
     //            just after drawing Ui react start exexuting useEffect it has empty dependency so it execute this one only once so even though page render this does not execute gaian
     //           return {} block is stored in react memory like it should be exexuted at the end 
   
   
   
   
   
   
   
     return (
       <div className='min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4 sm:p-6'>
         <div className='w-full max-w-350 min-h-[80vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col lg:flex-row overflow-hidden'>
   
           {/* video section */}
           <div className='w-full lg:w-[35%] bg-white flex flex-col items-center p-6 space-y-6 border-r border-gray-200'>
             <div className='w-full max-w-md rounded-2xl overflow-hidden shadow-xl'>
               <video
                 src={videoSource}
                 key={videoSource}
                 ref={videoRef}
                 muted
                 playsInline
                 preload="auto"
                 className="w-full h-auto object-cover"
               />
             </div>
   
             {/* subtitle */}
             {subtitle && (
               <div className='w-full max-w-md bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm'>
                 <p className='text-gray-700 text-sm sm:text-base font-medium text-center leading-relaxed'>{subtitle}</p>
               </div>
             )}
   
   
             {/* timer Area */}
             <div className='w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-md p-6 space-y-5'>
               <div className='flex justify-between items-center'>
                 <span className='text-sm text-gray-500'>
                   Interview Status
                 </span>
                 {isAIPlaying && <span className='text-sm font-semibold text-emerald-600'>
                   {isAIPlaying ? "AI Speaking" : ""}
                 </span>}
               </div>
   
               <div className="h-px bg-gray-200"></div>
   
               <div className='flex justify-center'>
   
                 <Timer timeLeft={timeLeft} totalTime={currentQuestion?.timeLimit} />
               </div>
   
               <div className="h-px bg-gray-200"></div>
   
               <div className='grid grid-cols-2 gap-6 text-center'>
                 <div>
                   <span className='text-2xl font-bold text-emerald-600'>{currentIndex + 1}</span>
                   <span className='text-xs text-gray-400'>Current Questions</span>
                 </div>
   
                 <div>
                   <span className='text-2xl font-bold text-emerald-600'>{questions.length}</span>
                   <span className='text-xs text-gray-400'>Total Questions</span>
                 </div>
               </div>
   
   
             </div>
           </div>
   
           {/* Text section */}
   
           <div className='flex-1 flex flex-col p-4 sm:p-6 md:p-8 relative'>
             <h2 className='text-xl sm:text-2xl font-bold text-emerald-600 mb-6'>
               AI Smart Interview
             </h2>
   
   
             {!isIntroPhase && (<div className='relative mb-6 bg-gray-50 p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm'>
               <p className='text-xs sm:text-sm text-gray-400 mb-2'>
                 Question {currentIndex + 1} of {questions.length}
               </p>
   
               <div className='text-base sm:text-lg font-semibold text-gray-800 leading-relaxed '>{currentQuestion?.question}</div>
             </div>)
             }
             <textarea
               placeholder="Type your answer here..."
               onChange={(e) => setAnswer(e.target.value)}
               value={answer}
               className="flex-1 bg-gray-100 p-4 sm:p-6 rounded-2xl resize-none outline-none border border-gray-200 focus:ring-2 focus:ring-emerald-500 transition text-gray-800" />
   
   
            {!feedback ? ( <div className='flex items-center gap-4 mt-6'>
               <motion.button
                 onClick={toggleMic}
                 whileTap={{ scale: 0.9 }}
                 className='w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-full bg-black text-white shadow-lg'>
                 {isMicOn ? <FaMicrophone size={20} /> : <FaMicrophoneSlash size={20}/>}
               </motion.button>
   
               <motion.button
               onClick={submitAnswer}
               disabled={isSubmitting}
                 whileTap={{ scale: 0.95 }}
                 className='flex-1 bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 sm:py-4 rounded-2xl shadow-lg hover:opacity-90 transition font-semibold disabled:bg-gray-500'>
                 {isSubmitting?"Submitting...":"Submit Answer"}
   
               </motion.button>
   
             </div>):(
               <motion.div 
                initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
               className='mt-6 bg-emerald-50 border border-emerald-200 p-5 rounded-2xl shadow-sm'>
                 <p className='text-emerald-700 font-medium mb-4'>{feedback}</p>
   
                 <button
                 onClick={handleNext}
   
                  className='w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 rounded-xl shadow-md hover:opacity-90 transition flex items-center justify-center gap-1'>
                   Next Question <BsArrowRight size={18}/>
                 </button>
   
               </motion.div>
             )}
           </div>
         </div>
   
       </div>
     )
   }
   
   export default Step2Interview


   // what we do in step2 
   // in step1. we have already generate interview question now we only use that que and take interview 
   // for each que we send to server and collect resposne (means serverURL is needed need to import it ans axios as well)
   //  we use react (so also import react)
   // dekho ab did we need to change something in our web page time to time -> yes dekho har que ka ek timer hoga or har sec aapko web page par immediately change karna pdega based on current value
   // so jab bhi humko humare web page par immediate change karna h -> use useState bcz hum timer ko ek state denge ab timer change toh react will re run the file and web page chnaged 
   // so need to import useState from react
   

   // working 
   // humare web page par microphone bhi h uss microphone se user joh bolege woh catch karna h
   // we use webkitSpeechRecogniation this is in bulit browser tool used to translate the speech into text message
   // its working when we write  new webkitSpeechRecog() the browser will create a new instance 
   // ab yeh ek instance humare microphone ko access karna chahta h but har koi ko thodi allow kar denge to use micrphone toh ab browser se ek request jayegi to OS ki this needs access of mic
   // you see pop up thta this needs microphone user allow karega toh usko access mil jayeg aand then microphone me joh bhi bolte ho usko pehle parse karega browser(use tools) and then use speech to text transaltion



   // we cannot use useState here for this 
   // why -> bcz let say tumne access diya ab ek live session create hua h jaha tumhara voice se text translate hote jara ab agar tum yaha useState usekaroge toh woh joh bhi tum text store karna chahte ho woh toh kar lega bcz useState me bhi ek memroy rhti h
   // but useState se re run hoga tum phir iss line par aaoge i.e new webkitSpeechreco() ab yeh phir run hoga ek or new instance banega (let say mic 2)and it try to access mic ab os bolega mene abhi mic ka acess alreay instance 1 ko diiya h toh yeh instance 1 se forcefully access le lega or tumko phit pop up btayega for instance 2 
   // ab tumne access le liya live session destroy ab react dekhega ki mere passs old instance ka information h but woh bich me hi exit ho gya jiske karn atumne joh pura answer diya whbhi store nhi h toh only few words are stored in you state
   // isliye hum yaha useState use nhi kar skte 

   // remeber jab bhi ese hardware connection se live session bnana ho toh  never use useState instead use REF
   // REf create a peramanent storage space and jab tum yaha change karoge toh react re run bhi nhi karega file , react fully ignore this ref kabhi bh re run ya kuch bhi nhi karega aapne aap
   // yeh ref delete hoga jab lifespan khtm ho jaye 
   // ab let say timer ka state change hua or file usne re run kari ab wapi se tum yeh new instance na bnao uske liye hum yeh mic instane ka cretion part isko useEffect me daal dte h so it execut once only
   // ab what does thisref do it simpy create a object in which there is 1 key i.e current isme tum store karna 
      // const recognitionRef = useRef(null);
      // recognitionRef = {
    //                      current:null  }



    // what we want that to speak our text 
    // for this browser has in built tool to speak any text i.e speechSynthesis() this requires an text speak object as a parameter woh object me hoga ki kya text speak karna h kis voice se speak karna h kya tone me kya pitch me speak karna h mtln it tell browser in which way you need to speeak
    // and to create this text speak object we use SpeechSynthesisUtterance() this gives a object jisme text voice tone pitch yeh keys h bas inpar value add karke speechzSynthesis ko dedo woh bol dega