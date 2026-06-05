// dekho yaha resume analyse karwa lete h 
// user apna resume send karega from frontend and
// ab multer usko store karega we can access the file using req.file
// ab dekho yeh resume ko ai model kodena h but ai model understands only text language so we have to convert pdf into text
//  ab pdf ko smjhne ke liye ek parser downlad kiya h pdfjs-dist
// but yeh pdfjs-dist ko binary data chahiye or humari pdf abhi usme nhi h 
// toh tum file read karo(agar. file read karna h toh file system se karenge )
// ab binary me file ka data agya h
// but still yeh binary format suitable nhi h ki pdfjs-dist apni file ko smjh sake 
// bcz it need file in uint8Array format toh yeh format me convert karo 
// dekho pdfjs-dist need 2 things file mmust be in binary and uint8Array format then it parses the file 
//



import fs from "fs";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { askAi } from "../../services/openRouter.service.js";
import Interview from "../models/interview.model.js";


export const analyzeResume = async(req , res)=>{
    try {
        if(!req.file){
        return res.status(400)
                 .json({message : "resume required "})
        }
      
        const filepath = req.file?.path ;
        const fileBuffer = await fs.promises.readFile(filepath);
        const uint8Array = new Uint8Array(fileBuffer);
        const pdf = await pdfjsLib.getDocument({data :uint8Array}).promise;
        let resumeText = "";

        // extract text from each page of the PDF
        for(let pageNum = 1 ; pageNum <= pdf.numPages ; pageNum++){
            const page = await pdf.getPage(pageNum);
            const content = await page.getTextContent();
            const pageText = content.items.map(item => item.str).join(" ");
            resumeText += pageText + "\n";
        }

        resumeText = resumeText.replace(/\s+/g, " ").trim();

        const messages = [
            {role : "system" ,
                 content : `
                 Extract structured data from resume.

                 Return strictly JSON :

                 {
                 "role" : "string",
                 "experience" :"string",
                 "projects" :["project1" , "project2"],
                 "skills" : ["skill1" , "skill2"]
                 }
                 `},
            {role : "user" ,
             content : resumeText }
            ];

    const aiResponse = await askAi(messages);
    const parsed = JSON.parse(aiResponse);
    fs.unlinkSync(filepath);
     
    res.json({
        role :parsed.role,
        experience : parsed.experience,
        projects : parsed.projects,
        skills : parsed.skills,
        resumeText
    });


    } catch (error) {
        console.log("here error" , error);
        if(req.file&& fs.existsSync(req.file.path)){
            fs.unlinkSync(req.file.path);
    }
    return res.status(500).json({message : error.message })
} 
}

export const generateQuestion =async(req,res)=>{
    try{
  let  {role, experience , mode , resumeText , projects , skills} = req.body;
  role =role?.trim();
    experience = experience?.trim();
    mode = mode?.trim();

    if(!role || !experience || !mode){
        return res.status(400).json({message:"role , expereiece and mode required "})
    }

    const user = await User.findById(req.userId);
    if(!user){
        return res.status(400).json({message:"user not found"});
    }
    if(user.credits < 50){
        return res.status(400).json({message:"not enough credits min 50 req"});
    }

    const projectText = Array.isArray(projects) && projects.length > 0 ? projects.join(", ") : "None";
    const skillText = Array.isArray(skills) && skills.length > 0 ? skills.join(", ") : "None";
    
    const safeResume = resumeText?.trim()|| "None";
   const userPrompt = `
   role:${role}
   experience:${experience}
   InterviewMode :${mode}
   projects :${projectText}
   skills :${skillText}
   Resume:${safeResume}
     `;

     if(!userPrompt.trim()){
        return res.status(400).json({
            message: "prompt content is empty"
        });
     }

     
     const messages = [

      {
        role: "system",
        content: `
You are a real human interviewer conducting a professional interview.

Speak in simple, natural English as if you are directly talking to the candidate.

Generate exactly 5 interview questions.

Strict Rules:
- Each question must contain between 15 and 25 words.
- Each question must be a single complete sentence.
- Do NOT number them.
- Do NOT add explanations.
- Do NOT add extra text before or after.
- One question per line only.
- Keep language simple and conversational.
- Questions must feel practical and realistic.

Difficulty progression:
Question 1 → easy  
Question 2 → easy  
Question 3 → medium  
Question 4 → medium  
Question 5 → hard  

Make questions based on the candidate’s role, experience,interviewMode, projects, skills, and resume details.
`
      }
      ,
      {
        role: "user",
        content: userPrompt
      }
    ];

    const aiResponse = await askAi(messages);
    if(!aiResponse || !aiResponse.trim()){
        return res.status(500).json({message:"AI returned empty response"});
    }
    const questionsArray = aiResponse
        .split("/n")
        .map(q => q.trim())
        .filter(q => q.length>0)
        .slice(0,5);

        if(questionsArray.length===0){
            return res.status(500).json({
                message:"Ai failed to generate questions"
            })
        }

        user.credits-=50;
        await user.save();

        const interview = await Interview.create({
            userId:user._id,
            role,
            experience,
           mode,
           resumeText:safeResume,
           questions:questionsArray.map((q,index)=>({
            question:q,
            difficulty : ["easy","easy","medium","medium","hard"][index],
            timeLimit:[60,60,90,90,120][index],

           }))

        })

        res.json({
            interviewId:interview._id,
            creditsLeft:user.credits,
            userName:user.name,
            questions:interview.questions
 
        });

    } catch(error){
        return res.status(500).json({message:`failed to generate ques ${error}`});
  
    }

}

export const submitAnswer = async(req,res)=>{
    // ai ne que diye honge woh humne user ko de diy honge 
    // user ne answer degayaha ab yeh answer hinge req.body me 
    // ab yeh answer dedo aimodel ko or woh btayega kesa kya ans diya h tumne 
    // ab yeh konse que ka answer h yeh bhi track rakh lenge 

    try {
        const {interviewId,questionIndex , answer , timeTaken} = req.body;
        const interview = await Interview.findById(interviewId);
        const question = await interview?.questions[questionIndex];

        if(!answer){
            question.score = 0;
            question.feedback= "you did not submit an answer";
            question.answer="";
            await interview.save();
            return res.json({
                feedback:question.feedback
        });
        }

        // if time exceeded 
        if(timeTaken > question.timeLimit){
            question.score = 0;
            question.feedback= "time Limit exceeded Answer not evalauted ";
            question.answer=answer;

            await interview.save();
            return res.json({
                feedback:question.feedback
            });
        }

        const messages = [
      {
        role: "system",
        content: `
You are a professional human interviewer evaluating a candidate's answer in a real interview.

Evaluate naturally and fairly, like a real person would.

Score the answer in these areas (0 to 10):

1. Confidence – Does the answer sound clear, confident, and well-presented?
2. Communication – Is the language simple, clear, and easy to understand?
3. Correctness – Is the answer accurate, relevant, and complete?

Rules:
- Be realistic and unbiased.
- Do not give random high scores.
- If the answer is weak, score low.
- If the answer is strong and detailed, score high.
- Consider clarity, structure, and relevance.

Calculate:
finalScore = average of confidence, communication, and correctness (rounded to nearest whole number).

Feedback Rules:
- Write natural human feedback.
- 10 to 15 words only.
- Sound like real interview feedback.
- Can suggest improvement if needed.
- Do NOT repeat the question.
- Do NOT explain scoring.
- Keep tone professional and honest.

Return ONLY valid JSON in this format:

{
  "confidence": number,
  "communication": number,
  "correctness": number,
  "finalScore": number,
  "feedback": "short human feedback"
}
`
      }
      ,
      {
        role: "user",
        content: `
Question: ${question.question}
Answer: ${answer}
`
      }
    ];

    const aiResponse = await askAi(messages);

    const parsed =JSON.parse(aiResponse);
    question.answer=answer;
    question.score=parsed.finalScore;
    question.confidence=parsed.confidence;
    question.communication=parsed.communication;
    question.correctness=parsed.correctness;
    question.feedback=parsed.feedback;

    await interview.save();

    return res.status(200).json({feedback:parsed.feedback});


        
    } catch (error) {
        return res.status(500).json({message:`failed to submit answe ${error}`});
    }
     
}

export const finishInterview = async (req , res) => {
    // at the end of interview what ai needs to do 
    // we have given score to each que we only need to find user in interview schema 
    // and then visit question and calculate score 
    // and take feedback given by ai and ask ai se again uska response nikal lo joh at the end of interviw send karna h

    try {
        const interviewId = req.body;
       const interview = await Interview.findById(interviewId);
       if(!interview){
        return res.status(400).json({message:"failed to find interviw"});
       }
       const questions= interview.questions;
       const totalQuestions = interview.questions.length;
       let totalScore=0;
       let totalConfidence=0;
       let totalCommunication = 0;
       let totalCorrectness =0;
       interview.questions.forEach((q)=>{
           totalScore+=q.score||0;
           totalConfidence+=q.confidence||0;
           totalCommunication+=q.communication||0;
           totalCorrectness+=q.correctness||0;
       });

       const finalScore=totalQuestions?totalScore/totalQuestions:0;
       const avgConfidence=totalQuestions?totalConfidence/totalQuestions:0;
       const avgCommunication=totalQuestions?totalCommunication/totalQuestions:0;
       const avgCorrectness=totalQuestions?totalCorrectness/totalQuestions:0;
       interview.finalScore=finalScore;
       interview.status="completed";
       await interview.save();
       
       return res
            .status(200)
            .json( {
                finalScore: Number(finalScore.toFixed(1)), // Round to 1 decimal place for better readability in the report
                confidence: Number(avgConfidence.toFixed(1)),
                communication: Number(avgCommunication.toFixed(1)),
                correctness: Number(avgCorrectness.toFixed(1)),
                questionWiseScore: interview.questions.map(q => ({
                    question: q.question,
                    answer: q.answer,
                    score: q.score || 0,
                    feedback: q.feedback || "",
                    confidence: q.confidence || 0,
                    communication: q.communication || 0,
                    correctness: q.correctness || 0
                })),
            })

       
        
    } catch (error){
        return res.status(500).json({message:`failed to finish Interview ${error}`});
    }

}

export const getMyInterviews = async(req,res)=>{
    try {
        const interview = await Interview.findOne({userId:req.userId})
                                 .sort({createdAt:-1})
                                .select("role experience mode finalScore status createdAt");

                                return res.status(200).json(interview);
       } catch (error) {
        return res.status(500).json({message:`failed to find currentUser Interview ${error}`})
        
    }
}

export const getInterviewReport = async (req,res) => {
    try {
        const interview = await Interview.findById(req.params.id);
        if(!interview){
            return res.status(404).json({message:"Interview not found "})
        }
      const totalQuestions = interview.questions.length;
       
       let totalConfidence=0;
       let totalCommunication = 0;
       let totalCorrectness =0;
       interview.questions.forEach((q)=>{
          
           totalConfidence+=q.confidence||0;
           totalCommunication+=q.communication||0;
           totalCorrectness+=q.correctness||0;
       });

       
       const avgConfidence=totalQuestions?totalConfidence/totalQuestions:0;
       const avgCommunication=totalQuestions?totalCommunication/totalQuestions:0;
       const avgCorrectness=totalQuestions?totalCorrectness/totalQuestions:0;
       
       return res.json({
        finalScore: interview.finalScore,
        confidence:Number(avgConfidence.toFixed(1)),
        communication:Number(avgCommunication.toFixed(1)),
        correctness:Number(avgCorrectness.toFixed(1)),
        questionWiseScore:interview.questions
       });



    } catch (error) {
    return res.status(500).json({message:`failed to find curent user interview report ${error} `})
    
    }
}