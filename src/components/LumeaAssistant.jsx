
import { useEffect, useRef, useState } from "react";
import "./LumeaAssistant.css";

const API_URL = "http://localhost:5001";

function LumeaAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Bonjour et bienvenue chez LUMÉA BEAUTY ! ✨ Je suis votre assistante beauté. Comment puis-je vous aider aujourd'hui ?"
    }
  ]);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();

    const text = message.trim();

    if (!text || loading) return;

    setMessages((current) => [
      ...current,
      { role: "user", content: text }
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/ai/assistant`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: text
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Une erreur est survenue."
        );
      }

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: data.answer
        }
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            "Désolée, je rencontre un problème de connexion. Veuillez réessayer."
        }
      ]);

      console.error("LUMÉA AI:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lumea-ai-widget">

      <button
        className="lumea-ai-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Ouvrir LUMÉA AI"
      >
        {isOpen ? "×" : "✧"}
      </button>

      {isOpen && (
        <div className="lumea-ai-window">

          <div className="lumea-ai-header">
            <div className="lumea-ai-avatar">L</div>

            <div className="lumea-ai-heading">
              <strong>LUMÉA BEAUTY</strong>
              <span>AI BEAUTY ASSISTANT</span>
            </div>

            <button
              className="lumea-ai-close"
              onClick={() => setIsOpen(false)}
              aria-label="Fermer"
            >
              ×
            </button>
          </div>

          <div className="lumea-ai-messages">

            {messages.map((item, index) => (
              <div
                key={index}
                className={`lumea-ai-message ${
                  item.role === "user"
                    ? "user-message"
                    : "assistant-message"
                }`}
              >
                {item.content}
              </div>
            ))}

            {loading && (
              <div className="lumea-ai-message assistant-message">
                L'assistante réfléchit...
              </div>
            )}

            <div ref={bottomRef}></div>
          </div>

          <form
            className="lumea-ai-form"
            onSubmit={handleSend}
          >
            <input
              type="text"
              placeholder="Posez votre question..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={1000}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
            >
              ➤
            </button>
          </form>

          <p className="lumea-ai-note">
            Votre beauté, notre inspiration.
          </p>

        </div>
      )}
    </div>
  );
}

export default LumeaAssistant;
