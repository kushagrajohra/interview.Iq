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


    } catch (error) {
        
    }
} 