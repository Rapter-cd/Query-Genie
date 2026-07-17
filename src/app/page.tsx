"use client";

import React, { useState, useRef, useEffect } from "react";
import ChatMessage from "@/components/ChatMessage";

type Message = {
  role: "user" | "assistant";
  content?: string;
  generated_sql?: string | null;
  validation_result?: { valid: boolean; reason?: string } | null;
  query_results?: any[] | null;
  insight_text?: string | null;
  chart_spec?: any | null;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const newMsgs = [...messages, { role: "user" as const, content: input }];
    setMessages(newMsgs);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMsgs }),
      });

      const data = await res.json();
      
      if (res.ok) {
        const updatedHistory = data.messages;
        const lastMsg = updatedHistory[updatedHistory.length - 1];
        
        let assistantMsg: Message;
        if (lastMsg.role === "assistant") {
          // Clarifier added an AI message
          assistantMsg = {
            ...lastMsg,
            generated_sql: data.generated_sql,
            validation_result: data.validation_result,
            query_results: data.query_results,
            insight_text: data.insight_text,
            chart_spec: data.chart_spec,
          };
        } else {
          // Successful query, no explicit AI message in history
          assistantMsg = {
            role: "assistant",
            content: "",
            generated_sql: data.generated_sql,
            validation_result: data.validation_result,
            query_results: data.query_results,
            insight_text: data.insight_text,
            chart_spec: data.chart_spec,
          };
        }
        
        setMessages([...newMsgs, assistantMsg]);
      } else {
        setMessages([
          ...newMsgs,
          { role: "assistant", content: "Sorry, an error occurred on the server.", validation_result: { valid: false, reason: data.error } }
        ]);
      }
    } catch (err) {
      console.error(err);
      setMessages([
        ...newMsgs,
        { role: "assistant", content: "Network error occurred." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>QueryGenie</h1>
        <p>Natural Language to SQL Business Intelligence</p>
      </header>

      <main className="chat-container">
        {messages.length === 0 && (
          <div style={{ textAlign: "center", color: "var(--text-secondary)", marginTop: "40px" }}>
            <p>Ask a question about the Northwind database.</p>
            <p style={{ fontSize: "0.9rem", marginTop: "10px" }}>Try: "Show me the top 5 products by price"</p>
          </div>
        )}
        
        {messages.map((msg, i) => (
          <ChatMessage key={i} {...msg} />
        ))}
        
        {loading && (
          <div className="loading-indicator">
            <div className="spinner"></div>
            Processing query...
          </div>
        )}
        <div ref={chatEndRef} />
      </main>

      <form className="input-container" onSubmit={handleSend}>
        <input
          type="text"
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question..."
          disabled={loading}
        />
        <button type="submit" className="send-btn" disabled={loading || !input.trim()}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2.01 21L23 12L2.01 3L2 10L17 12L2 14L2.01 21Z" fill="currentColor"/>
          </svg>
        </button>
      </form>
    </div>
  );
}
