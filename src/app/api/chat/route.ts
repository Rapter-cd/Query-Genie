import { NextResponse } from "next/server";
import { runAgent } from "@/lib/agent/runAgent";
import { HumanMessage, AIMessage, BaseMessage } from "@langchain/core/messages";

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    
    // Map frontend messages to Langchain messages
    const langchainMessages: BaseMessage[] = messages.map((m: any) => {
      if (m.role === "user") return new HumanMessage(m.content);
      return new AIMessage(m.insight_text || m.content || "Here are your results.");
    });

    // Invoke the single agent function
    const finalState = await runAgent(langchainMessages);
    
    // Convert back to simple JSON for frontend
    const newHistory = finalState.messages.map((m: BaseMessage) => ({
      role: m._getType() === "human" ? "user" : "assistant",
      content: m.content
    }));

    return NextResponse.json({
      messages: newHistory,
      generated_sql: finalState.generated_sql,
      validation_result: finalState.validation_result,
      query_results: finalState.query_results,
      insight_text: finalState.insight_text,
      chart_spec: finalState.chart_spec,
    });
  } catch (error: any) {
    console.error("Chat API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
