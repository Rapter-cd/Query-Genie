import { ChatGroq } from "@langchain/groq";
import { BaseMessage } from "@langchain/core/messages";
import * as fs from "fs";
import * as path from "path";

export async function sqlGenerator(messages: BaseMessage[], intent: string): Promise<string> {
  const llm = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: "llama-3.3-70b-versatile",
    temperature: 0,
  });

  const schemaStr = fs.readFileSync(path.join(process.cwd(), "schema.md"), "utf-8");

  let contextStr = "Conversation History:\n";
  if (intent === "followup") {
    contextStr += messages
      .slice(Math.max(0, messages.length - 4))
      .map((msg) => `${msg._getType()}: ${msg.content}`)
      .join("\n");
  } else {
    const lastMsg = messages[messages.length - 1];
    contextStr += `user: ${lastMsg.content}`;
  }

  const prompt = `You are a strict, expert PostgreSQL developer for the Northwind database.
Your job is to write a highly accurate SQL SELECT query that answers the user's question based on the provided schema.

Schema details:
${schemaStr}

Rules:
1. ONLY return the raw SQL query. Do not wrap it in markdown code blocks like \`\`\`sql ... \`\`\`. Do NOT include any explanatory text. 
2. Only use the tables and columns provided in the schema.
3. Your query must be a SINGLE SELECT statement. DO NOT chain multiple statements.
4. DO NOT use any destructive operations (INSERT, UPDATE, DELETE, DROP, etc).

${contextStr}

Generate the SQL query to answer the user's latest question:`;

  const response = await llm.invoke([{ role: "user", content: prompt }]);
  let sql = response.content as string;

  if (sql.startsWith("```sql")) {
    sql = sql.replace(/^```sql/, "");
  }
  if (sql.startsWith("```")) {
    sql = sql.replace(/^```/, "");
  }
  if (sql.endsWith("```")) {
    sql = sql.replace(/```$/, "");
  }
  
  return sql.trim();
}
