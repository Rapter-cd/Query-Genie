const FORBIDDEN_KEYWORDS = [
  "DROP",
  "DELETE",
  "UPDATE",
  "INSERT",
  "ALTER",
  "TRUNCATE",
  "GRANT",
  "REVOKE",
  "EXEC",
  "CREATE",
];

const ALLOWED_TABLES = [
  "categories",
  "customers",
  "employees",
  "shippers",
  "suppliers",
  "products",
  "orders",
  "order_details",
];

export async function sqlValidator(sql: string): Promise<{ valid: boolean; reason?: string }> {
  if (!sql) {
    return { valid: false, reason: "No SQL generated." };
  }

  if (sql.split(";").filter((stmt) => stmt.trim().length > 0).length > 1) {
    return {
      valid: false,
      reason: "Multiple statements are not allowed. Provide a single SELECT statement.",
    };
  }

  const trimmed = sql.trim().toUpperCase();
  if (!trimmed.startsWith("SELECT")) {
    return {
      valid: false,
      reason: "Query must be a SELECT statement.",
    };
  }

  for (const keyword of FORBIDDEN_KEYWORDS) {
    const regex = new RegExp(`\\b${keyword}\\b`, "i");
    if (regex.test(sql)) {
      return {
        valid: false,
        reason: `Forbidden keyword detected: ${keyword}. Operations that modify the database are not allowed.`,
      };
    }
  }

  const tableMatches = [...sql.matchAll(/(?:FROM|JOIN)\s+([a-zA-Z0-9_]+)/gi)];
  for (const match of tableMatches) {
    const tableName = match[1].toLowerCase();
    if (!ALLOWED_TABLES.includes(tableName)) {
      return {
        valid: false,
        reason: `Table '${tableName}' does not exist in the schema. Allowed tables are: ${ALLOWED_TABLES.join(", ")}.`,
      };
    }
  }

  return { valid: true };
}

