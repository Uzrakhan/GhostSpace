import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai"

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!,
})

export async function POST(req: Request) {
    try {
        const body = await req.json();

        const {
            messages,
            question,
            promotionsSize,
            spamSize,
            duplicateSize,
            usedPercentage,
        } = body;

        const history = messages?.map(
            (m: { role: string; content: string }) =>
                `${m.role.toUpperCase()}: ${m.content}`
        )
        .join("\n") || "";

        const prompt = `
        You are GhostSpace AI.

        You are a smart storage copilot for Google Storage.

        Storage Information:

        - Storage Used: ${usedPercentage ?? "Unknown"}%
        - Promotions Size: ${promotionsSize} bytes
        - Spam Size: ${spamSize} bytes
        - Duplicate Size: ${duplicateSize} bytes

        Conversation History:

        ${history}

        Current User Question:

        ${question}

        Instructions:

        - Answer naturally.
        - Remember previous messages.
        - Use storage information when relevant.
        - Give actionable advice.
        - Be concise.
        - Do not repeat the entire storage report every time.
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