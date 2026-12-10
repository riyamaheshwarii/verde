
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Trash2 } from "lucide-react";
import {
  deleteChat,
  getSavedChats,
  SavedChat,
} from "@/lib/chat-memory";

export default function ChatHistoryPage() {
  const [chats, setChats] = useState<SavedChat[]>([]);

  function refresh() {
    setChats(getSavedChats());
  }

  useEffect(() => {
    refresh();
  }, []);

  function remove(id: string) {
    deleteChat(id);
    refresh();
  }

  function reopen(chat: SavedChat) {
    localStorage.setItem("verde_active_chat", JSON.stringify(chat));
    window.location.href = "/stylist";
  }

  return (
    <main className="site-container" style={{ paddingTop: 40, paddingBottom: 80 }}>
      <Link href="/stylist" style={{ display: "inline-flex", gap: 8, color: "inherit", textDecoration: "none" }}>
        <ArrowLeft size={17} /> Back to AI Stylist
      </Link>

      <div style={{ margin: "45px 0 30px" }}>
        <span className="eyebrow">YOUR VERDÉ JOURNEY</span>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 48, fontWeight: 400 }}>
          Chat History
        </h1>
        <p style={{ color: "#77796f" }}>
          Revisit your previous styling conversations.
        </p>
      </div>

      {chats.length === 0 ? (
        <p style={{ color: "#77796f", padding: "30px 0" }}>
          No saved conversations yet. Start chatting with your AI stylist!
        </p>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {chats.map((chat) => (
            <div
              key={chat.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 15,
                padding: 22,
                border: "1px solid #e8e6dc",
                background: "#fff",
              }}
            >
              <button
                onClick={() => reopen(chat)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  flex: 1,
                  border: 0,
                  background: "transparent",
                  textAlign: "left",
                  cursor: "pointer",
                  color: "#252b23",
                }}
              >
                <MessageCircle color="#75836b" />
                <span>
                  <strong style={{ display: "block" }}>{chat.title}</strong>
                  <small style={{ color: "#77796f" }}>
                    {chat.messages.length} messages · {new Date(chat.updatedAt).toLocaleString()}
                  </small>
                </span>
              </button>

              <button
                onClick={() => remove(chat.id)}
                aria-label="Delete conversation"
                style={{ border: 0, background: "transparent", cursor: "pointer" }}
              >
                <Trash2 size={18} color="#a65c52" />
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
