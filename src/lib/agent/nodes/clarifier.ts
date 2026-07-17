import { ChatGroq } from "@langchain/groq";
import { BaseMessage } from "@langchain/core/messages";

export async function clarifier(messages: BaseMessage[], intent?: string, validationReason?: string): Promise<string> {
  const llm = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: "llama-3.3-70b-versatile",
    temperature: 0.2,
  });

  const lastUserMessage = messages[messages.length - 1].content;
  let prompt = "";

  if (intent === "ambiguous") {
    prompt = `The user asked an ambiguous or unclear question: "${lastUserMessage}". 
Generate a polite, single-sentence response asking for clarification. Remind them you are an assistant that can query the Northwind database for sales, products, customers, and employee data.`;
  } else if (validationReason) {
    prompt = `The user asked: "${lastUserMessage}". 
The system generated an SQL query that failed safety validation. 
Reason for failure: ${validationReason}
Generate a polite response explaining that you cannot execute the query due to a safety restriction or missing data schema, and ask them to rephrase. Keep it under 2 sentences.`;
  } else {
    prompt = `Generate a polite response asking the user to clarify their request.`;
  }

  const response = await llm.invoke([{ role: "user", content: prompt }]);
  
  return response.content as string;
}
