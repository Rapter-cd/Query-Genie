"use client";

import React, { useState } from "react";
import ChartRenderer from "./ChartRenderer";

type MessageProps = {
  role: "user" | "assistant";
  content?: string;
  generated_sql?: string | null;
  validation_result?: { valid: boolean; reason?: string } | null;
  query_results?: any[] | null;
  insight_text?: string | null;
  chart_spec?: any | null;
};

export default function ChatMessage({
  role,
  content,
  generated_sql,
  validation_result,
  query_results,
  insight_text,
  chart_spec,
}: MessageProps) {
  const [showSql, setShowSql] = useState(false);

  if (role === "user") {
    return (
      <div className="message user-message">
        <div className="message-bubble">{content}</div>
      </div>
    );
  }

  return (
    <div className="message assistant-message">
      <div className="message-content">
        {content && <p className="assistant-text">{content}</p>}
        
        {insight_text && <p className="insight-text">{insight_text}</p>}

        {chart_spec && query_results && (
          <ChartRenderer spec={chart_spec} data={query_results} />
        )}

        {query_results && query_results.length > 0 && (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  {Object.keys(query_results[0]).map((key) => (
                    <th key={key}>{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {query_results.slice(0, 10).map((row, i) => (
                  <tr key={i}>
                    {Object.values(row).map((val: any, j) => (
                      <td key={j}>{String(val)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {query_results.length > 10 && (
              <p className="table-footer">Showing 10 of {query_results.length} rows</p>
            )}
          </div>
        )}

        {validation_result && !validation_result.valid && (
          <div className="validation-error">
            <span className="error-icon">⚠️</span>
            <p>{validation_result.reason}</p>
          </div>
        )}

        {generated_sql && (
          <div className="sql-container">
            <button className="toggle-sql-btn" onClick={() => setShowSql(!showSql)}>
              {showSql ? "Hide SQL" : "View Generated SQL"}
            </button>
            {showSql && (
              <pre className="sql-code">
                <code>{generated_sql}</code>
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
