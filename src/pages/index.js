// src/pages/index.js
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const MODELS = [
  { id: "llama-3.1-8b-instant", label: "llama-3.1-8b-instant (rápido)" },
  { id: "llama-3.3-70b-versatile", label: "llama-3.3-70b-versatile (versátil)" },
  { id: "meta-llama/llama-guard-4-12b", label: "meta-llama/llama-guard-4-12b (seguridad)" },
  { id: "openai/gpt-oss-120b", label: "openai/gpt-oss-120b (alto contexto)" },
  { id: "openai/gpt-oss-20b", label: "openai/gpt-oss-20b (balance)" }
];

export default function Home() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hola, soy tu bot. ¿Qué quieres construir hoy?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState("openai/gpt-oss-120b");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("jarc:model");
      if (saved) setModel(saved);
    } catch (e) {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("jarc:model", model);
    } catch (e) {}
  }, [model]);

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;

    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, model }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [...next, { role: "assistant", content: data.reply || "Sin respuesta" }]);
      } else {
        const errMsg = data?.error || "Error hablando con la IA.";
        setMessages(prev => [...next, { role: "assistant", content: `Error: ${errMsg}` }]);
      }
    } catch (err) {
      setMessages(prev => [...next, { role: "assistant", content: "Error hablando con la IA." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="chat-container">
      <h1>Chat IA (Groq + Next.js)</h1>
      <p className="subtitle">Demo lista para hackathon.</p>

      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <label style={{ fontSize: 14, color: "#444" }}>Modelo:</label>
        <select
          value={model}
          onChange={(e) => setModel(e.target.value)}
          style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #ccc" }}
        >
          {MODELS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
        </select>
        <div style={{ marginLeft: "auto", fontSize: 13, color: "#666" }}>
          Modelo actual: <strong>{MODELS.find(m => m.id === model)?.label || model}</strong>
        </div>
      </div>

      <div className="chat-box">
        {messages.map((m, i) => {
          const isUser = m.role === "user";
          return (
            <div key={i} className={`message-row ${isUser ? "user" : "assistant"}`}>
              <div className={`message ${isUser ? "user-msg" : "assistant-msg"}`}>
                {isUser ? (
                  <span>{m.content}</span>
                ) : (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={send} className="chat-form">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu mensaje…"
        />
        <button disabled={loading}>
          {loading ? "Enviando…" : "Enviar"}
        </button>
      </form>
    </div>
  );
}
