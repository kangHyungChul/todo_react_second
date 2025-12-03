"use server";

import { GoogleGenAI, type Content, type Part } from "@google/genai";
import fs from "fs";
import path from "path";

const ai = new GoogleGenAI({});

const searchKakaoMap = async (input: string) => {
    try {

    } catch(error) {
        console.error(error);
        return null;
    }
}

export const geminiResponse = async(input: string) => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: input,
        config: {
            systemInstruction: `
                당신은 지리 정보 전문가입니다. 
                Google Maps 도구를 사용하여 사용자가 요청한 장소의 정확한 최신 정보를 찾으세요.
                찾은 정보를 바탕으로 **반드시** 아래의 JSON 형식으로만 응답하세요. 
                설명이나 마크다운 코드 블럭(\`\`\`json) 없이 순수 JSON 문자열만 반환하세요.
                검색결과가 여러개라면 가장 정확도가 높은 하나만 반환하세요.

                [응답 예시]
                {
                    "name": "장소 이름",
                    "formatted_address": "전체 주소",
                    "geometry": {
                        "location": {
                            "lat": 37.123456,
                            "lng": 127.123456
                        }
                    },
                    "url": "https://www.google.com/maps/..."
                }
            `,
            // systemInstruction: `
            //     당신은 지리 정보 전문가입니다. 
            //     Google Maps 도구를 사용하여 사용자가 요청한 장소의 정확한 최신 정보를 찾으세요.
            //     찾은 정보를 바탕으로 **반드시** 아래의 JSON 형식으로만 응답하세요. 
            //     설명이나 마크다운 코드 블럭(\`\`\`json) 없이 순수 JSON 문자열만 반환하세요.
            //     검색결과가 여러개라면 가장 정확도가 높은 하나만 반환하세요.

            //     [응답 예시]
            //     {
            //         "name": "장소 이름",
            //         "formatted_address": "전체 주소",
            //         "geometry": {
            //             "location": {
            //                 "lat": 37.123456,
            //                 "lng": 127.123456
            //             }
            //         },
            //         "url": "https://www.google.com/maps/..."
            //     }
            // `,
            thinkingConfig: {
                thinkingBudget: 0 // 사고 중지(메모리 초과 방지)
            },
            // responseMimeType: "application/json",
            // responseSchema: {
            //     type: "OBJECT",
            //     properties: {
            //         name: { type: "STRING", description: "장소의 이름" },
            //         formatted_address: { type: "STRING", description: "전체 주소" },
            //         geometry: {
            //             type: "OBJECT",
            //             properties: {
            //                 location: {
            //                     type: "OBJECT",
            //                     properties: {
            //                         lat: { type: "NUMBER", description: "위도" },
            //                         lng: { type: "NUMBER", description: "경도" }
            //                     },
            //                     required: ["lat", "lng"]
            //                 }
            //             },
            //             required: ["location"]
            //         },
            //         url: { type: "STRING", description: "위도, 경도 기반한 구글지도 url" }
            //     },
            //     required: ["name", "formatted_address", "geometry", "url"]
            // },
            tools: [{googleMaps: {}}]
        }
    });
    return response.text;
};



const manualPath = path.join(process.cwd(), 'public', 'guidebook.pdf');
// 파일이 있으면 Buffer로 읽고, 없으면 null
const manualBuffer = fs.existsSync(manualPath) ? fs.readFileSync(manualPath) : null;

// 확인용 로그 (Buffer 크기 출력)
if (manualBuffer) {
    console.log(`PDF Loaded successfully. Size: ${manualBuffer.length} bytes`);
} else {
    console.log(`PDF Not found at: ${manualPath}`);
}

// 챗봇 메시지 타입 정의
export interface ChatMessage {
    role: "user" | "model";
    parts: Part[]; // 라이브러리의 Part 타입 사용

}

// PDF 기반 챗봇 응답 함수
export const geminiChatResponse = async (history: ChatMessage[], input: string) => {
    // 사용자 질문 파트
    const userParts: Part[] = [{ text: input }];

    // PDF 파일이 로드되어 있다면, 질문과 함께 데이터 전송 (Base64 인코딩)
    if (manualBuffer) {
        userParts.unshift({
            inlineData: {
                mimeType: "application/pdf",
                data: manualBuffer.toString("base64")
            }
        });
    }

    // 시스템 프롬프트: PDF 내용을 참고하라는 지시
    const systemPrompt = `
        당신은 첨부된 PDF 문서(가이드북) 내용을 숙지한 상담원입니다.
        사용자의 질문에 대해 반드시 **첨부된 문서의 내용**을 근거로 답변하세요.
        문서에 없는 내용에 대해서는 "가이드북에 없는 내용이라 답변드리기 어렵습니다."라고 정중히 답하세요.
    `;

    // 대화 기록 구성
    const chatHistory: Content[] = [
        ...history,
        { role: "user", parts: userParts }
    ];

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: chatHistory,
        config: {
            temperature: 0.2, // 매뉴얼 준수를 위해 창의성 낮춤
            systemInstruction: systemPrompt
        }
    });
    
    return response.text;
};
