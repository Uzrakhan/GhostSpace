import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai"

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!,
})

export async function POST(req: Request) {
    try {
        const body = await req.json();

        const {
            question,
            promotionsSize,
            spamSize,
            duplicateSize,
            usedPercentage,
        } = body;

        const prompt = `
You are GhostSpace AI.

You are an intelligent storage assistant.

Storage Information:

- Storage Used: ${usedPercentage}%
- Promotions Size: ${promotionsSize} bytes
- Spam Size: ${spamSize} bytes
- Duplicate Size: ${duplicateSize} bytes

User Question:

"${question}"

Answer naturally.
Do not repeat raw numbers unless useful.
Give personalized recommendations.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt
        })

        return NextResponse.json({
            plan: response.text
        })
    } catch (error) {
        console.error(error)

        return NextResponse.json(
            { error: "Failed to generate plan" },
            { status: 500 }   
        )
    }
}