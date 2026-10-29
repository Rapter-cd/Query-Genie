import { Client } from "pg";

export async function queryExecutor(sql: string): Promise<{ query_results?: any[]; generated_sql?: string; error?: string }> {
  if (!sql) {
    throw new Error("Cannot execute invalid or empty SQL");
  }

  // Strip trailing semicolon — LLM sometimes adds one, and appending LIMIT after it breaks syntax
  let finalSql = sql.replace(/;\s*$/, "").trim();
  
  // Row limit enforcement: inject LIMIT 200 if not already present
  if (!/LIMIT\s+\d+/i.test(finalSql)) {
    finalSql += "\nLIMIT 200";
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    statement_timeout: 5000, 
    query_timeout: 5000,
  });

  try {
    await client.connect();
    await client.query("BEGIN READ ONLY;");
    const result = await client.query(finalSql);
    await client.query("ROLLBACK;"); 

    return { 
      query_results: result.rows,
      generated_sql: finalSql 
    };
  } catch (error: any) {
    console.error("Query Execution Error:", error);
    return {
      error: `Query execution failed: ${error.message}`
    };
  } finally {
    await client.end();
  }
}

