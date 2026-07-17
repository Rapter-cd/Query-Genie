import { BaseMessage, AIMessage } from "@langchain/core/messages";
import { intentRouter } from "./nodes/intentRouter";
import { sqlGenerator } from "./nodes/sqlGenerator";
import { sqlValidator } from "./nodes/sqlValidator";
import { queryExecutor } from "./nodes/queryExecutor";
import { clarifier } from "./nodes/clarifier";
import { insightGenerator } from "./nodes/insightGenerator";
import { chartSelector } from "./nodes/chartSelector";

export type AgentResponse = {
  messages: BaseMessage[];
  generated_sql?: string | null;
  validation_result?: { valid: boolean; reason?: string } | null;
  query_results?: any[] | null;
  insight_text?: string | null;
  chart_spec?: any | null;
};

export async function runAgent(messages: BaseMessage[]): Promise<AgentResponse> {
  try {
    const intent = await intentRouter(messages);

    if (intent === "ambiguous") {
      const clarification = await clarifier(messages, intent);
      return {
        messages: [...messages, new AIMessage(clarification)],
        insight_text: clarification,
      };
    }

    const sql = await sqlGenerator(messages, intent);
    const validation = await sqlValidator(sql);

    if (!validation.valid) {
      const clarification = await clarifier(messages, intent, validation.reason);
      return {
        messages: [...messages, new AIMessage(clarification)],
        generated_sql: sql,
        validation_result: validation,
        insight_text: clarification,
      };
    }

    const execResult = await queryExecutor(sql);
    
    if (execResult.error) {
       const clarification = await clarifier(messages, intent, execResult.error);
       return {
         messages: [...messages, new AIMessage(clarification)],
         generated_sql: execResult.generated_sql || sql,
         validation_result: { valid: false, reason: execResult.error },
         insight_text: clarification,
       };
    }

    const results = execResult.query_results || [];
    
    const [insight, chart] = await Promise.all([
      insightGenerator(results, messages),
      chartSelector(results)
    ]);

    return {
      messages: [...messages, new AIMessage(insight)],
      generated_sql: execResult.generated_sql,
      validation_result: validation,
      query_results: results,
      insight_text: insight,
      chart_spec: chart,
    };
  } catch (error: any) {
    console.error("Agent error:", error);
    const fallbackMsg = "Sorry, I encountered an unexpected error while processing your request.";
    return {
      messages: [...messages, new AIMessage(fallbackMsg)],
      insight_text: fallbackMsg,
    };
  }
}
