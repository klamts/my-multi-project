import { GoogleGenAI, Type } from "@google/genai";
import { Landmark, Orientation, Point } from '../types';
import { MAP_DATA_FOR_AI } from '../constants';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        moveSuccessful: {
            type: Type.BOOLEAN,
            description: "True ONLY for successful movement commands ('go straight', 'turn'). False for queries or invalid moves."
        },
        feedback: {
            type: Type.STRING,
            description: "A very short, user-facing, child-friendly message in English explaining the result. E.g., 'Okay, turning left!', 'This is the corner of Green Street and Summer Street.', or 'Oops, you can't go that way.'"
        },
        newPosition: {
            type: Type.OBJECT,
            description: "The character's new {x, y} coordinates after the move. If unsuccessful or a query, this is the current position.",
            properties: {
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER }
            },
        },
        newOrientation: {
            type: Type.STRING,
            description: "The character's new orientation ('N', 'E', 'S', 'W'). If unsuccessful or a query, this is the current orientation.",
        },
        highlight: {
            type: Type.OBJECT,
            description: "Optional. Use for educational queries. Null for movement commands.",
            properties: {
                type: { type: Type.STRING, description: "'intersection' or 'landmark_area'" },
                data: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            nullable: true,
        },
        pathPreview: {
            type: Type.ARRAY,
            description: "Optional. For successful moves, an array of {x,y} points showing the path preview. Null for queries or failed moves.",
            items: {
                type: Type.OBJECT,
                properties: {
                    x: { type: Type.NUMBER },
                    y: { type: Type.NUMBER }
                }
            },
            nullable: true,
        }
    }
};

const pronunciationSchema = {
    type: Type.OBJECT,
    properties: {
        overallScore: { type: Type.NUMBER, description: "An overall pronunciation score from 0 (poor) to 100 (perfect)." },
        feedback: { type: Type.STRING, description: "A friendly, user-facing summary of the pronunciation performance, highlighting strengths and areas for improvement." },
        wordAnalysis: {
            type: Type.ARRAY,
            description: "A word-by-word analysis. Each item must correspond to a word in the reference text.",
            items: {
                type: Type.OBJECT,
                properties: {
                    word: { type: Type.STRING, description: "The word from the original reference text." },
                    score: { type: Type.NUMBER, description: "Pronunciation score for this specific word (0-100)." },
                    phoneticFeedback: { type: Type.STRING, description: "Brief, specific feedback for this word if score is low (e.g., 'The 'th' sound was unclear' or 'This word was missed'). Must be null if the score is high (e.g., above 85).", nullable: true }
                }
            }
        }
    }
};


export async function getNextMove(currentPosition: Point, currentOrientation: Orientation, userInput: string): Promise<any> {
    const prompt = `
    You are a movement and query calculator for a children's English learning game. Your task is to interpret a command and provide the result in JSON.

    MAP DATA: ${JSON.stringify(MAP_DATA_FOR_AI)}
    CURRENT STATE:
    - Position: { x: ${currentPosition.x}, y: ${currentPosition.y} }
    - Orientation: '${currentOrientation}' (N, E, S, W)
    - User Input: "${userInput}"

    COMMAND TYPES:
    1. MOVEMENT COMMANDS ('Go straight', 'Turn left on...', 'Turn right on...'):
       - Calculate the new position and orientation. Crucially, also generate a 'pathPreview' to visually show the move.
       - 'moveSuccessful' MUST be true.
       - 'feedback' should be simple, like "Going straight!" or "Turning left onto Spring Street."
       - 'highlight' must be null.
       - PATH PREVIEW RULES:
         - The path must start at the character's current position.
         - For "Go straight": The path should be a straight line to the next intersection and extend about 5 units past it to clearly show the direction.
         - For "Turn left/right": The path is an 'L' shape. It goes from the current position to the center of the intersection, then turns and extends about 10 units down the new street.
       - Your final 'newPosition' should be the coordinates of the destination intersection.

    2. QUERY COMMANDS (asking about locations):
       - These do not move the character. 'moveSuccessful' must be false.
       - 'newPosition' and 'newOrientation' must be the same as the current state.
       - 'pathPreview' must be null.
       - Populate the 'highlight' object and provide educational 'feedback'.
       - Examples:
         - Input: "on the corner of Spring Street and Summer Street" -> highlight: { type: 'intersection', data: ['Spring Street', 'Summer Street'] }
         - Input: "what is next to the school" -> highlight: { type: 'landmark_area', data: ['School'] }

    3. INVALID COMMANDS:
       - If the command is not a valid move or query.
       - 'moveSuccessful': false, 'feedback': "Please use commands like 'Go straight' or ask about a corner.", 'highlight': null, 'pathPreview': null.

    YOUR TASK:
    Analyze the user input, determine the command type, and return a JSON object that strictly follows the schema. Ensure the response is child-friendly.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.1,
            },
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        return {
            moveSuccessful: false,
            feedback: "Sorry, I'm a bit confused. Could you try asking in a different way?",
            newPosition: currentPosition,
            newOrientation: currentOrientation,
        };
    }
}

export async function getPronunciationAnalysis(referenceText: string, userText: string): Promise<any> {
     const prompt = `
    You are an expert English pronunciation evaluator for a language learning app. Your task is to analyze a user's spoken response (provided as text) by comparing it to a reference text. Provide a detailed, constructive analysis in JSON format.

    Reference Text: "${referenceText}"
    User's Spoken Text: "${userText}"

    EVALUATION CRITERIA:
    1.  **Word-by-Word Accuracy**: Compare each word from the user's text to the reference text.
    2.  **Clarity and Correctness**: Assess how correctly each word was likely pronounced based on the transcription.
    3.  **Omissions/Additions**: Identify if words were skipped or extra words were added.
    4.  **Scoring**: Assign a score from 0 (very poor) to 100 (perfect) for each word and for the overall response. A score below 60 is poor, 60-85 is acceptable, and above 85 is good.
    5.  **Feedback**: Provide concise, helpful feedback.

    JSON OUTPUT REQUIREMENTS:
    - Your entire output must be a single JSON object that strictly adheres to the provided schema.
    - The 'wordAnalysis' array must contain an object for *every single word* in the original reference text, in the correct order.
    - If the user missed a word, its score should be 0 and the feedback should indicate it was missed.
    - If the user added words, ignore them in the word-by-word analysis but mention it in the overall feedback.

    YOUR TASK:
    Analyze the user's text against the reference text and return a JSON object based on the schema.
    `;

     try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: pronunciationSchema,
                temperature: 0.3,
            },
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);

    } catch (error) {
        console.error("Error calling Gemini API for pronunciation:", error);
        return {
            overallScore: 0,
            feedback: "Sorry, an error occurred while analyzing your speech. Please try again.",
            wordAnalysis: referenceText.split(' ').map(word => ({ word, score: 0, phoneticFeedback: 'Analysis failed' })),
        };
    }
}
