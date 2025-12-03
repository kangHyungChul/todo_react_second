"use client";

// import { gptResponse } from "@/lib/useGptFetch";
import { geminiResponse, geminiChatResponse } from "@/lib/useGeminiFetch";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function GeminiComponent() {
  const [response, setResponse] = useState("질문내용이 출력되는 곳입니다.");
  const responseFunc = async () => {
    const response = await geminiChatResponse([], "워크데이");
    setResponse(response || "");
  };
  return (
    <div>
      <p>{response}</p>
      <Button onClick={responseFunc}>질문하기</Button>
    </div>
  );
}
