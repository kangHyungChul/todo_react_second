import OpenAI from "openai";
const client = new OpenAI();

export const gptResponse = async(input: string) => {
    const response = await client.responses.create({
        model: "gpt-5-nano",
        input: input
    });
    return response.output_text;
};