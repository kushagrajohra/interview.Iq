// dekho chal kya rha h 
// user apna resume send karega from frontend and 
// woh resume ki pdf ayegi backend ke pass multer usko store kar lega in public foder 
// ab dekho humko yeh resume ko ai ko dena h 
// but hume yaad rkhna ai models ka use kar rhe h and ai models only understnd text language 
// mtlb pehle pdf se usko text me convert karna pdega dekho pdf me styles hogi design hogi woh sab ko hata ke pure text extract karenge from Resume
// pdf ko parse karne ke liye ek tool h pdf-parser woh direct download karlo 
// phir apan usko ai model ko send karenge throughh OpenRouter 


import express from "express";
import isAuth from "../middleware/isAuth.js";
import {upload} from "../middleware/upload.js";
import { analyzeResume, 
    finishInterview,
     generateQuestion, 
     getInterviewReport, 
     getMyInterviews, 
     submitAnswer } from "../controllers/interview.controller.js";

 
const interviewRouter = express.Router();
interviewRouter.post("/resume" , isAuth ,
    upload.single("resume") , analyzeResume
);
interviewRouter.post("/generate-questions",isAuth,generateQuestion)
interviewRouter.post("/submit-answer",isAuth,submitAnswer)
interviewRouter.post("/finish",isAuth,finishInterview);
interviewRouter.get("/get-interview",isAuth,getMyInterviews)
interviewRouter.get("/report/:id",isAuth,getInterviewReport);

export default interviewRouter;