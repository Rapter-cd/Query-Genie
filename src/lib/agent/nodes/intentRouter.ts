import { ChatGroq } from "@langchain/groq";
import { BaseMessage } from "@langchain/core/messages";
import { z } from "zod";

const intentSchema = z.object({
  intent: z
    .enum(["new", "followup", "ambiguous"])
    .describe(
      "Classify the user's input. 'new' if it's a completely new question. 'followup' if it references the previous context/question. 'ambiguous' if it's too vague to answer or unrelated."
    ),
});

export async function intentRouter(messages: BaseMessage[]): Promise<string> {
  const llm = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: "llama-3.3-70b-versatile",
    temperature: 0,
  });

  const structuredLlm = llm.withStructuredOutput(intentSchema, {
    name: "intent_classification",
  });

  const lastMessage = messages[messages.length - 1];
  
  const systemPrompt = `You are a query intent classifier for a business intelligence assistant querying the Northwind database.
Analyze the user's latest message and classify it into one of these categories:
- 'new': A brand new question (e.g. "Show me top products", "What is the revenue for 2023").
- 'followup': A question that relies on previous context (e.g. "Now break that down by region", "What about just the ones from USA").
- 'ambiguous': A statement that is too vague, conversational filler, or unanswerable without more clarification (e.g. "Hello", "Show me stuff", "I want data").

Conversation history for context:
${messages
  .map((msg) => `${msg._getType()}: ${msg.content}`)
  .join("\n")}
`;

  try {
    const result = await structuredLlm.invoke([
      { role: "system", content: systemPrompt },
      lastMessage
    ]);
    return result.intent;
  } catch (e) {
    console.error("Intent router error:", e);
    return "ambiguous"; // Default to ambiguous on failure to be safe
  }
}
