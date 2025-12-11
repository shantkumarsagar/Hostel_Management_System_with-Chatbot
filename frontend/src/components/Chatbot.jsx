import { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import "./css/Chatbot.css";

export default function Chatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const [position, setPosition] = useState({ x: 20, y: 20 });

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await axios.post("http://localhost:5000/chatbot", { message: input });
      const botMessage = { sender: "bot", text: response.data.response };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Error fetching chatbot response:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const container = document.querySelector(".chatbot-messages");
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages]);

  return (
    <>
      {isOpen ? (
        <div className="chatbot-container fixed-chatbot">
          <div className="chatbot-header">
            AI Chatbot
            <button className="chatbot-close-button" onClick={() => setIsOpen(false)}>×</button>
          </div>
          <div className="chatbot-messages">
            {messages.map((msg, index) => (
              <div key={index} className={msg.sender === "user" ? "user-message" : "bot-message"}>
                {msg.text}
              </div>
            ))}
            {loading && <div className="bot-message">Typing...</div>}
          </div>
          <div className="chatbot-input-container">
            <input
              type="text"
              className="chatbot-input"
              placeholder="Type a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
            />
            <button className="chatbot-send-button" onClick={sendMessage}>Send</button>
          </div>
        </div>
      ) : (
        <motion.div
          className="chatbot-minimized"
          onClick={() => setIsOpen(true)}
          drag
          dragMomentum={false}
          dragConstraints={{
            top: 0,
            left: 0,
            right: window.innerWidth - 64,
            bottom: window.innerHeight - 64,
          }}
          style={{
            position: "fixed",
            left: position.x,
            top: position.y,
          }}
          onDragEnd={(event, info) => {
            setPosition({ x: info.point.x, y: info.point.y });
          }}
        >
          💬
        </motion.div>
      )}
    </>
  );
}
