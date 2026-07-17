import { ChatGroq } from "@langchain/groq";
import { BaseMessage } from "@langchain/core/messages";

export async function insightGenerator(results: any[], messages: BaseMessage[]): Promise<string> {
  if (!results || results.length === 0) {
    return "No data found for this query.";
  }

  const llm = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: "llama-3.1-8b-instant",
    temperature: 0.3,
  });

  const lastUserMessage = messages[messages.length - 1].content;
  
  const resultsStr = JSON.stringify(results.slice(0, 20));

  const prompt = `You are a business intelligence analyst.
The user asked: "${lastUserMessage}"
The database returned the following JSON results (up to 20 rows shown):
${resultsStr}

Task: Write a 1-2 sentence plain-English business takeaway based on this data. 
Do not just list the numbers; frame it as a business insight. (e.g. "Product X drove 18% of revenue this quarter — worth checking whether current stock can support continued demand.")
Do not mention the SQL query or JSON structure.`;

  const response = await llm.invoke([{ role: "user", content: prompt }]);
  
  return response.content as string;
}
