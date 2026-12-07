"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useRef, useState } from "react";

export default function Chat() {
  const [userId, setUserId] = useState("alice");
  const user = useRef(userId);
  user.current = userId;
  const { messages, sendMessage, setMessages, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat", body: () => ({ userId: user.current }) }),
  });
  const [input, setInput] = useState("");

  return (
    <main style={{ maxWidth: 640, margin: "40px auto", fontFamily: "system-ui, sans-serif", padding: "0 16px" }}>
      <h1 style={{ fontSize: 20 }}>Chatbot with Recallic memory</h1>
      <p style={{ color: "#666", fontSize: 14 }}>
        Tell it something about yourself, press <b>New chat</b>, and ask about it. Switch the user to see that each
        user has their own memory.
      </p>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <label>
          User <input value={userId} onChange={(e) => setUserId(e.target.value)} style={{ width: 120 }} />
        </label>
        <button onClick={() => setMessages([])}>New chat</button>
      </div>
      {messages.map((m) => (
        <div key={m.id} style={{ margin: "12px 0", whiteSpace: "pre-wrap" }}>
          <b>{m.role === "user" ? "You" : "AI"}:</b>{" "}
          {m.parts.map((p, i) => (p.type === "text" ? <span key={i}>{p.text}</span> : null))}
        </div>
      ))}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!input.trim()) return;
          sendMessage({ text: input });
          setInput("");
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={status === "ready" ? "Say something..." : "..."}
          style={{ width: "100%", padding: 8 }}
        />
      </form>
    </main>
  );
}
