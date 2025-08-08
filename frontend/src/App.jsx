import React, { useState } from "react";
import { Send, Trash2, Loader } from "lucide-react";

const ChatbotApp = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const BACKEND_URL = "http://localhost:8000";

  const sendMessage = async () => {
    setError("");

    if (!input.trim()) {
      setError("Please ask a question!");
      return;
    }

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userMessage.content }),
      });

      if (!response.ok) {
        // Try to extract FastAPI's JSON error { detail: ... }
        let serverDetail = "";
        try {
          const errJson = await response.json();
          serverDetail = errJson?.detail ?? "";
        } catch {
          serverDetail = response.statusText || "";
        }

        // Map common cases from your backend
        let defaultError = "Unexpected error. Please try again.";
        switch (response.status) {
          case 400:
            defaultError = serverDetail || "Your question seems empty or invalid.";
            break;
          case 401:
            defaultError =
              serverDetail || "Invalid API key. Check backend credentials.";
            break;
          case 404:
            defaultError = serverDetail || "Model deployment not found.";
            break;
          case 429:
            defaultError =
              serverDetail || "Rate limit exceeded. Please wait and retry.";
            break;
          case 503:
            defaultError =
              serverDetail ||
              "AI service unavailable. Check backend configuration.";
            break;
          default:
            defaultError =
              serverDetail || `Request failed with status ${response.status}.`;
        }

        throw new Error(defaultError);
      }

      const data = await response.json();
      const aiMessage = { role: "assistant", content: data.response };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      console.error("Error:", err);
      // Network errors (fetch threw before any response)
      if (err instanceof TypeError) {
        setError(
          "Network error. Is the backend reachable on http://localhost:8000?"
        );
      } else {
        setError(err.message || "Failed to get response.");
      }
      // Remove optimistic user message
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  const clearConversation = () => {
    setMessages([]);
    setInput("");
    setError("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      {/* Centered card container */}
      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b text-center">
          <h1 className="text-3xl font-bold text-gray-800">
            AI Chatbot Sherpa digital assignment
          </h1>
          <p className="text-gray-600 mt-2">Powered by Azure OpenAI</p>
        </div>

        {/* Body: messages list */}
        <div className="flex-1 h-[60vh] min-h-[420px] max-h-[70vh] overflow-y-auto p-6 bg-white">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center text-gray-500">
                <p className="text-xl mb-2">Welcome</p>
                <p>Start a conversation by typing a message below.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-3xl rounded-xl p-4 ${
                      message.role === "user"
                        ? "bg-blue-500 text-white"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    <div className="flex items-start space-x-2">
                      <span className="text-lg">
                        {message.role === "user" ? "👤" : "🤖"}
                      </span>
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-xl p-4">
                    <div className="flex items-center space-x-2">
                      <Loader className="animate-spin h-5 w-5 text-gray-600" />
                      <span className="text-gray-600">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer: input and actions */}
        <div className="p-4 border-t">
          {error && (
            <div className="mb-3 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
          <div className="flex gap-3">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type your question here..."
              className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={2}
              disabled={isLoading}
            />
            <div className="flex flex-col gap-2">
              <button
                onClick={sendMessage}
                disabled={isLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2"
              >
                <Send className="h-5 w-5" />
                <span>Send</span>
              </button>
              <button
                onClick={clearConversation}
                disabled={isLoading}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2"
              >
                <Trash2 className="h-5 w-5" />
                <span>Clear</span>
              </button>
            </div>
          </div>
          <div className="mt-3 text-xs text-gray-500 text-center">
            Press Enter to send, Shift+Enter for new line
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatbotApp;
