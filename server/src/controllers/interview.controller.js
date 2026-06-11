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
import {User} from "../models/user.model.js";


export const analyzeResume = async(req , res)=>{
    try {
         console.log("check karte jao");
        if(!req.file){
        return res.status(400)
                 .json({message : "resume required "})
        }
      
        const filepath = req.file?.path ;
        // multer ne apni puri file ko disc me store kar diya h(in binary computer me sab kuch store binary me hota h);
        // dekho ab yeh binary file joh disc me h usko har koi tohread nhi kar skta tumko kya karna h ai ko file denge(in human text format not in binary) ab yeh binary data. ko parse karke again human understandable format me convert karo
        const fileBuffer = await fs.promises.readFile(filepath);
        // await bcz file read kaorge and it take time 
        // ab hum fs.promises.readFile(filepath) pure binary data ko ram me layenge toh usko raw chunk of bits mtlb kuch memory location me layenge in RAM 
        // fileBuffer store that raw chunk of data in let say 8 bits of hexadecimal digit ab yeh chunks 
        // example -> <Buffer 25 50 44 46 2d 31 2e 34 0a 25 d3 eb e5 f3>
        // 
        // uint8Array u means unsigned 8 means 8 bit mtlb yeh filebuffer ke hexadecimal digits ko unsigned int of 8 bits me convert kar dega in 0 to 255
        const uint8Array = new Uint8Array(fileBuffer);
        // uint8Array this is an array of unsigned int of 8 bits 
        // abhi bhi data human understandable nhi h toh humne ek packgae download kiya h psfjs-dist joh convert karke me help karega  

        const pdf = await pdfjsLib.getDocument({data :uint8Array}).promise;
        // this parse those numbers and after analyse whole pdf data it returns an document object as meta data example totalpages in file ,fonts or some tools to grab specific page etc

        let resumeText = "";

        // extract text from each page of the PDF
        for(let pageNum = 1 ; pageNum <= pdf.numPages ; pageNum++){
            const page = await pdf.getPage(pageNum);
            const content = await page.getTextContent();
            // Important Concept: A PDF doesn't store text in clean paragraphs. It stores text as raw coordinates on a canvas (e.g., “The word 'Kushagra' is printed at X=50, Y=100”). The content variable holds an array of all these individual text snippets.
            // item.str se woh coordinates se word extract karo
            // content.items is an list of object represent every tiny text snippet of page
            // ab item stores that cordinates of that word item.str se woh word extraxt kara h 
            // content.items.map(item => item.str) this is array of all those words now inn words se ek text bnao by separating each word by space thats why .join("")

           const pageText = content.items.map(item => item.str).join(" ");
            resumeText += pageText + "\n";
        }
          //.  ab dekho joh resume text me human understandable words h but it is messy right now means there are multiple sapces or tabs present between words to make it more organised we need to remove these unwanted spaces 
        resumeText = resumeText.replace(/\s+/g, " ").trim();
        // /\s+/g means \s means whitespace tabs 
        //.             + means one or more spaces or tabs 
        //.             /g means search in global files you search these in entire global files and replace with just single space 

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
    
    return res.status(501).json({message : error.message })
} 
}

export const generateQuestion =async(req,res)=>{
    try{
// role, experience , mode , resumeText , projects , skills this information is retuned after analysing resume to frontend and now frontend send this data in req.body
//. means without fillling these detail at frontend page you cant hit the url for generate question 
   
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
   Role:${role}
   Experience:${experience}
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

    // openRouter returns an response from ai models it returns an string where each question is separated by enter(\n) 
   // .split() is method which applied on string it used to devide or we can say split the string into substrings
   //here .split("\n") means it searches for \n means enter in string and store each substring in an array 
   // means each que is now seaparated as individual element of array
   // aiResponse.split("\n") this now represents an array
   // ex ["que1","que2","que3","que4","que5"]
     // if any index is empty remove it from array bcz sometimes ai create extra enter space in its response so now when .split(\n) works they think it is sone differet que and add this as different question so now we need to remove it 
      // look 
      // let say  aiResponse .split("\n"). = ["que1","que2","   ","",que3 , que4 ,que 5];
      //.   now map se trim karlo aiResponse.split("\n") .map(q => q.trim()) = ["que1","que2","","",que3 , que4 ,que 5]
      //.   .filter(q => q.length>0) this removes the empty index where que isnot present means index 2 and 3 from our example 

      //our system prompt strictly asked the AI for exactly 5 questions. However, AI models can occasionally misbehave and output 6 or 7 questions.
    // .slice(0, 5) starts at index position 0 and extracts exactly 5 items from the array. This guarantees that no matter what the AI outputs, your database will only receive the first 5 questions, keeping your interview structure perfectly consistent.
       
        
       
     
     const questionsArray =  aiResponse
        .split("\n")
        .map(q => q.trim())
        .filter(q => q.length>0)
        .slice(0,5);
       
      
        if(questionsArray.length===0){
            
            return res.status(500).json({
                message:"Ai failed to generate questions"
            })
        }

        user.credits-=50;/// what if there is problem in future and still you deduct credit from user think about it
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

        return res.json({
            interviewId:interview._id,// we are sending this interview_id to fronted bcz after these frontend click submit button and we need to store the answwer in InterviewSchema but how did we know where is the current interview entry in this db to find current interview we need these interview_id 
            /// using these interview_Id we directly know which interview is going on means which InterviewSchema entry needs to find and store answer in it
            creditsLeft:user.credits,
            userName:user.name,
            questions:interview.questions
 
        });

    } catch(error){
        return res.status(500).json({message:`failed to generate ques ${error}`});
  
    }

}

export const submitAnswer = async(req,res)=>{
    // ai ne que diye honge woh humne user ko de diye 
    // user ne answer degayaha ab yeh answer honge req.body me 
    // ab yeh answer dedo aimodel ko or woh btayega kesa kya ans diya h tumne 
    // ab yeh konse que ka answer h yeh bhi track rakh lenge 

    try {
        const {interviewId,questionIndex , answer , timeTaken} = req.body;
        const interview = await Interview.findById(interviewId);
        if (!interview) {
          return res.status(404).json({ message: "Interview session not found in mongoDb" });
          }
        //const question = await interview?.questions[questionIndex];
        const question = interview.questions[questionIndex];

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
    //When your code executes await askAi(messages), the AI returns its answer across the internet. Even if you explicitly ordered the AI to format its answer like JSON in your system prompt, it still travels down the wire as a Raw String.
    // this ai response which is normally a text which conatin information like score ,feedback etc but we cant access these data like aiResponse.skill bcz its simply a text
    // and for JS this is just a normal string and it cant do anything about it js understands JSON format 
    // so we need to understand this text and extract the useful information and store it as json format so we can use this information 
    // and for that JSON.parse(aiResponse) this used 
    // dekho JSON.parse() takes paramter which is strictly following JSON format here the response send by ai is string but still it is following json format so make sure to pass a text or string which is strictly following json format it will instantly crash your whole server if the AI outputs anything else.


    const parsed =JSON.parse(aiResponse);// aiResponse(need to follow json format )
    question.answer=answer;
    question.score=parsed.finalScore;
    question.confidence=parsed.confidence;
    question.communication=parsed.communication;
    question.correctness=parsed.correctness;
    question.feedback=parsed.feedback;

    await interview.save();

    return res.status(200).json({feedback:parsed.feedback});


        
    } catch (error) {
        return res.status(500).json({message:`failed to submit answer ${error}`});
    }
     
}

export const finishInterview = async (req , res) => {
    // at the end of interview what ai needs to do 
    // we have given score to each que we only need to find user in interview schema 
    // and then visit question and calculate score 
    // and take feedback given by ai and ask ai se again uska response nikal lo joh at the end of interviw send karna h

    try {
        const {interviewId} = req.body;
       const interview = await Interview.findById(interviewId);
       if(!interview){
        return res.status(400).json({message:"failed to find interviw"});
       }
    //    const questions= interview.questions;
    //    if(questions.length ==0){
    //     return res.status(404).json({message:"the answer are not stored in DB"});
    //    }
       const totalQuestions = interview.questions.length;
       let totalScore=0;
       let totalConfidence=0;
       let totalCommunication = 0;
       let totalCorrectness =0;
       let numberOfQue = 0;
       interview.questions.forEach((q)=>{
        // what if any question is not there let say for some question undefined is present then currently we are giving score 0 for that question 
        // solution -> The Professional Fix: Dynamic Averaging
         ///Instead of forcing a re-take or giving them a punishing 0, you should skip the broken question entirely during the math loop and calculate the final average based only on the questions that were successfully scored
         if(q.score){numberOfQue++;}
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
                questionWiseScore: interview.questions.map((q) => ({
                    question: q.question,
                    score: q.score || 0,
                    feedback: q.feedback || "",
                    confidence: q.confidence || 0,
                    communication: q.communication || 0,
                    correctness: q.correctness || 0
                })),
            })

       
        
    } catch (error){
        return res.status(500).json({message:`failed to finish Interview ${error}`});
    }  };


export const getMyInterviews = async(req,res)=>{
    try {
        //get my interview ka kaam h let. say user ne interview de diya now usko frontend par bta bhi diya let say humne ek feature bnaya h jab hum baad me bhi humara interview dekh 
        //toh yeh function help karega to get the most recent  interview 
        // it may be possible user has given a lot of interview and all are stored in Interview DB
      
        const interview = await Interview.find({userId:req.userId})
                                 .sort({createdAt:-1})
                                .select("role experience mode finalScore status createdAt");
            // .sort(createdat -1) means yeh all document jisme userId h req,userid unko sort kareda in descending order 
            //  -1  means sort at desc and +1 means sort at ascending order
            


               return res.status(200).json(interview);
       } catch (error) {
        return res.status(500).json({message:`failed to find currentUser Interview ${error}`})
        
    }
}

export const getInterviewReport = async (req,res) => {
    try {
        const interview = await Interview.findById(req.params.id);
        // why we are using params here not req.body
        // Standard GET Rules: This is a GET request (fetching data, not creating or modifying it). By standard HTTP guidelines, GET requests should not have a req.body payload. Some browsers and networks completely strip out bodies from GET requests, which would crash your app
        if(!interview){
            return res.status(404).json({message:"Interview not found "})
        } 
        //ab tum soch rhe hoge ki humare pass yeh frontend se yeh interviewId bhej kese rahe h dekho tumne pehle getMyinterviews run kra hoga usne yeh current user ke sare old interview send kar diye honge ab woh sab me interviewId h or kuch other information 
        // ab hum ek dashboard bnaenge waha for each interview uski interviewId button ke sath secretly store karayenge you can say
        // hum mappping karenge yeh interview div ka id yeh h aisa ab jese hi user clicks on interview button to get that interview report yaha hum url se bhej denge from frontend
        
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