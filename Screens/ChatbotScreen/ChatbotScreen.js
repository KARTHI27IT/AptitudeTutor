
import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";

export default function ChatbotScreen() {
  const [messages, setMessages] = useState(() => [
    {
      id: cryptoRandomId(),
      sender: "bot",
      text:
        "Hi! I’m your Aptitude Mentor. Upload a math problem image and I’ll explain it step by step.",
      suggestions: [
        "Upload an image of a math problem",
        "Need help with algebra?",
        "Show me a geometry problem",
      ],
    },
  ]);

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [image, setImage] = useState(null);
  const [desc, setDesc] = useState("");
  const [solution, setSolution] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);
  const scrollRef = useRef(null);

  // Auto-scroll to bottom when messages update
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  function sendMessage(text, isImage = false) {
    const trimmed = (text || input).trim();
    if (!trimmed && !isImage) return;

    const userMsg = {
      id: cryptoRandomId(),
      sender: "user",
      text: isImage ? "_uploaded_image_" : trimmed,
      isImage: isImage,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    if (isImage) {
      solveEquation();
    } else {
      // Fake thinking delay + reply
      setIsTyping(true);
      setTimeout(() => {
        const botReply = generateBotReply(trimmed);
        setMessages((prev) => [...prev, botReply]);
        setIsTyping(false);
      }, 800);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  function handleSuggestionClick(q) {
    sendMessage(q);
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      sendMessage("Image uploaded", true);
    }
  };

  const solveEquation = async () => {
    if (!image) return;
    
    setLoading(true);
    setIsTyping(true);
    setSolution("");
    setVideoUrl("");
    
    try {
      const formData = new FormData();
      formData.append("image", image);
      formData.append("desc", desc);

      const res = await axios.post("http://localhost:4000/solve-equation", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      setSolution(res.data.solution);
      
      const botReply = {
        id: cryptoRandomId(),
        sender: "bot",
        text: res.data.solution,
        suggestions: ["Generate video explanation", "Explain another problem"],
      };
      
      setMessages((prev) => [...prev, botReply]);
    } catch (err) {
      const errorMsg = {
        id: cryptoRandomId(),
        sender: "bot",
        text: "Sorry, I couldn't solve that problem. Please try another image.",
        suggestions: ["Try a different image", "Ask for help with formatting"],
      };
      setMessages((prev) => [...prev, errorMsg]);
    }
    
    setLoading(false);
    setIsTyping(false);
  };

  const handleGenerateVideo = async () => {
    if (!solution) return;
    
    setVideoLoading(true);
    setIsTyping(true);
    setVideoUrl("");
    
    try {
      const res = await axios.post("http://localhost:4000/generate-video", {
        solution,
        desc
      });
      
      setVideoUrl(res.data.videoUrl);
      
      const videoMsg = {
        id: cryptoRandomId(),
        sender: "bot",
        text: `_video_ready_`,
        videoUrl: res.data.videoUrl,
        suggestions: ["Solve another problem", "Explain the steps again"],
      };
      
      setMessages((prev) => [...prev, videoMsg]);
    } catch (err) {
      const errorMsg = {
        id: cryptoRandomId(),
        sender: "bot",
        text: "Sorry, I couldn't generate the video. Please try again.",
        suggestions: ["Retry video generation", "Get step-by-step text"],
      };
      setMessages((prev) => [...prev, errorMsg]);
    }
    
    setVideoLoading(false);
    setIsTyping(false);
  };

  return (
    <div className="chatbot-root">
      <style>{css}</style>

      <div className="chatbot">
        <header className="chat-header">
          <div className="chat-title">Aptitude Mentor</div>
          <div className="chat-sub">Chatbot Tutor • Step-by-step explanations</div>
        </header>

        <main ref={scrollRef} className="messages" aria-live="polite">
          {messages.map((m) => (
            <MessageBubble 
              key={m.id} 
              m={m} 
              onSuggestion={handleSuggestionClick}
              onGenerateVideo={handleGenerateVideo}
              videoLoading={videoLoading}
            />
          ))}

          {isTyping && (
            <div className="row bot">
              <div className="avatar" aria-hidden />
              <div className="bubble typing">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
              </div>
            </div>
          )}
        </main>

        <footer className="composer" role="form" aria-label="Send a message">
          <div className="input-container">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: 'none' }}
              id="image-upload"
            />
            <label htmlFor="image-upload" className="upload-btn btn secondary">
              📷 Upload
            </label>
            <textarea
              className="input"
              placeholder="Type a question…  (Enter to send, Shift+Enter for new line)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
            />
          </div>
          <div className="actions">
            <button
              className="btn secondary"
              type="button"
              onClick={() => setInput("")}
              title="Clear"
            >
              Clear
            </button>
            <button className="btn primary" type="button" onClick={() => sendMessage()}>
              Send
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

function MessageBubble({ m, onSuggestion, onGenerateVideo, videoLoading }) {
  const isBot = m.sender === "bot";
  const isUser = m.sender === "user";

  const content = useMemo(() => {
    if (m.isImage) {
      return <div className="image-placeholder">📷 Image uploaded</div>;
    }
    
    if (m.text === "_video_ready_" && m.videoUrl) {
      return (
        <div className="video-container">
          <video 
            src={`http://localhost:4000${m.videoUrl}`} 
            controls 
            width="100%" 
            height="200"
          />
          <p>Here's your step-by-step video explanation!</p>
        </div>
      );
    }

    // Render step-by-step if bot reply contains numbered steps separated by \n\n
    if (isBot && m.text.includes("Step 1")) {
      return m.text.split("\n\n").map((p, i) => (
        <p key={i} className="step">
          {p}
        </p>
      ));
    }
    
    if (isBot && m.text.includes("FINAL ANSWER")) {
      return (
        <>
          <div className="solution-text">
            {m.text.split("\n").map((line, i) => (
              <p key={i} className={line.includes("FINAL ANSWER") ? "final-answer" : ""}>
                {line}
              </p>
            ))}
          </div>
          {m.text.includes("FINAL ANSWER") && (
            <button 
              className="generate-video-btn" 
              onClick={onGenerateVideo}
              disabled={videoLoading}
            >
              {videoLoading ? "Generating..." : "🎬 Generate Video Explanation"}
            </button>
          )}
        </>
      );
    }
    
    return <p className="plain">{m.text}</p>;
  }, [m.text, isBot, isUser, m.isImage, m.videoUrl, videoLoading]);

  return (
    <div className={`row ${isBot ? "bot" : "user"}`}>
      {isBot && <div className="avatar" aria-hidden />}
      <div className={`bubble ${isBot ? "bot" : "user"}`}>
        {content}
        {isBot && m.suggestions?.length ? (
          <div className="chips">
            {m.suggestions.map((s) => (
              <button key={s} className="chip" onClick={() => onSuggestion(s)}>
                {s}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

// --- Helpers ---
function cryptoRandomId() {
  // fallback if crypto not available
  try {
    return crypto.randomUUID();
  } catch {
    return Math.random().toString(36).slice(2);
  }
}

function generateBotReply(question) {
  // Very lightweight templated reply for demo purposes
  const steps = [
    "Step 1: Understand the problem and write the given data.",
    "Step 2: Identify the formula or concept needed.",
    "Step 3: Substitute values and compute carefully.",
    "Step 4: State the final answer with units (if any).",
  ];

  let explanation = steps.join("\n\n");

  // Simple domain-aware hints
  const q = question.toLowerCase();
  if (q.includes("lcm")) {
    explanation = [
      "Step 1: Prime factorize both numbers: 12 = 2^2 × 3; 18 = 2 × 3^2.",
      "Step 2: LCM = product of highest powers ⇒ 2^2 × 3^2 = 36.",
      "Step 3: So, LCM(12, 18) = 36.",
      "Step 4: Tip: LCM uses max powers; HCF uses min powers.",
    ].join("\n\n");
  } else if (q.includes("train") || q.includes("speed")) {
    explanation = [
      "Step 1: Crossing a pole ⇒ distance = length of train = 120 m; time = 6 s.",
      "Step 2: Speed = distance/time = 120/6 = 20 m/s.",
      "Step 3: Convert to km/h: 20 × 18/5 = 72 km/h.",
      "Step 4: Answer: 20 m/s (72 km/h).",
    ].join("\n\n");
  } else if (q.includes("ratio") || q.includes("ages")) {
    explanation = [
      "Step 1: Let ages be 4x and 5x; sum 4x + 5x = 45.",
      "Step 2: 9x = 45 ⇒ x = 5.",
      "Step 3: Ages are 20 and 25 years.",
      "Step 4: Verify: 20:25 simplifies to 4:5.",
    ].join("\n\n");
  }

  const followups = [
    "Upload an image of a math problem",
    "Try a similar problem",
    "Ask for video explanation",
  ];

  return {
    id: cryptoRandomId(),
    sender: "bot",
    text: explanation,
    suggestions: followups,
  };
}

// --- Embedded CSS ---
const css = `
:root {
  --bg: #0b0f1a;
  --panel: #0f1525;
  --panel-2: #121a2e;
  --text: #e8eefc;
  --muted: #a9b6d3;
  --bot: #192445;
  --user: #3451a1;
  --chip: #253157;
  --accent: #6ea8ff;
  --border: #213056;
  --shadow: 0 10px 25px rgba(0,0,0,0.35);
  --success: #4caf50;
}

* { box-sizing: border-box; }
html, body, #root { height: 100%; }
body { margin:0; background: var(--bg); font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; color: var(--text); }

.chatbot-root { min-height: 100vh; display: grid; place-items: center; padding: 16px; }

.chatbot {
  width: 100%;
  max-width: 900px;
  height: 86vh;
  background: linear-gradient(180deg, var(--panel) 0%, var(--panel-2) 100%);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: var(--shadow);
  display: grid;
  grid-template-rows: auto 1fr auto;
  overflow: hidden;
}

.chat-header { padding: 16px 20px; border-bottom: 1px solid var(--border); display: flex; flex-direction: column; gap: 4px; }
.chat-title { font-size: 18px; font-weight: 700; letter-spacing: 0.2px; }
.chat-sub { font-size: 13px; color: var(--muted); }

.messages {
  padding: 18px;
  overflow-y: auto;
}

.row { display: flex; align-items: flex-end; gap: 10px; margin: 10px 0; }
.row.user { justify-content: flex-end; }

.avatar {
  width: 34px; height: 34px; border-radius: 50%; background: radial-gradient(circle at 30% 30%, #7fb0ff, #3f5db8 60%, #25346d);
  border: 1px solid #2f4ea0;
  flex: 0 0 34px;
}

.bubble {
  max-width: 75%;
  padding: 12px 14px;
  border-radius: 14px;
  line-height: 1.4;
  font-size: 15px;
  border: 1px solid var(--border);
  box-shadow: 0 3px 12px rgba(0,0,0,0.25);
}
.bubble.bot { background: var(--bot); }
.bubble.user { background: var(--user); }

p.plain { margin: 0; }
.step { margin: 0 0 10px 0; }
.step:last-child { margin-bottom: 0; }

.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.chip {
  background: var(--chip);
  border: 1px solid var(--border);
  color: var(--text);
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
  cursor: pointer;
}
.chip:hover { filter: brightness(1.1); }

.typing { display: inline-flex; gap: 6px; padding: 10px 12px; }
.dot { width: 6px; height: 6px; border-radius: 50%; background: #9db8ff; opacity: 0.3; animation: blink 1.2s infinite; }
.dot:nth-child(2) { animation-delay: 0.2s; }
.dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes blink {
  0%, 80%, 100% { opacity: 0.25; transform: translateY(0); }
  40% { opacity: 1; transform: translateY(-2px); }
}

.composer {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border-top: 1px solid var(--border);
  background: rgba(0,0,0,0.12);
}

.input-container {
  display: flex;
  gap: 10px;
  align-items: flex-end;
}

.upload-btn {
  height: 44px;
  display: flex;
  align-items: center;
  cursor: pointer;
}

.input {
  flex: 1;
  min-height: 44px;
  max-height: 140px;
  resize: vertical;
  background: #0e1427;
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 10px 12px;
  outline: none;
}
.input:focus { border-color: #3f64d0; box-shadow: 0 0 0 3px rgba(63,100,208,0.25); }

.actions { display: flex; gap: 8px; justify-content: flex-end; }
.btn {
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 10px 14px;
  font-weight: 600;
  cursor: pointer;
}
.btn.primary { background: #3556b0; color: white; }
.btn.primary:hover { filter: brightness(1.1); }
.btn.secondary { background: #1a2444; color: var(--text); }
.btn.secondary:hover { filter: brightness(1.1); }

.image-placeholder {
  color: var(--accent);
  font-style: italic;
}

.video-container {
  margin-top: 10px;
}

.video-container video {
  border-radius: 8px;
  margin-bottom: 10px;
}

.generate-video-btn {
  margin-top: 10px;
  background: var(--success);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  cursor: pointer;
  font-weight: 600;
}

.generate-video-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.final-answer {
  font-weight: bold;
  color: var(--success);
  border-top: 1px solid var(--border);
  padding-top: 10px;
  margin-top: 10px;
}

.solution-text {
  white-space: pre-wrap;
}

@media (max-width: 600px) {
  .bubble { max-width: 85%; }
  .chatbot { height: 88vh; }
  .input-container {
    flex-direction: column;
  }
  .upload-btn {
    width: 100%;
    justify-content: center;
  }
}
`;