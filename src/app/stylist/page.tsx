
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowUp,
  ArrowLeft,
  Sparkles,
  Leaf,
  ShoppingBag,
  LoaderCircle,
  MessageCircle,
  RefreshCw,
} from "lucide-react";

import {
  getSavedChats,
  saveChat,
  SavedChatMessage,
} from "@/lib/chat-memory";

type Product = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: string;
  brand: string | null;
  price: number;
  materials: string[];
  colors: string[];
  sizes: string[];
  sustainabilityScore: number;
  stock: number;
  image: string | null;
  reason: string;
};

type Message = {
  role: "user" | "assistant";
  content: string;
  recommendations?: Product[];
};

const suggestions = [
  {
    title: "College outfit",
    description: "Casual and comfortable under ₹3,000",
    prompt: "Suggest a casual college outfit under Rs. 3000.",
  },
  {
    title: "Minimal aesthetic",
    description: "Build a clean, minimalist wardrobe",
    prompt: "Help me create a minimalist outfit using neutral colours.",
  },
  {
    title: "Date night",
    description: "Something elegant and effortless",
    prompt: "Suggest an elegant outfit for a date night.",
  },
  {
    title: "Everyday essentials",
    description: "Versatile pieces worth investing in",
    prompt: "Recommend versatile everyday wardrobe essentials.",
  },
];

export default function StylistPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [chatId, setChatId] = useState("");

    useEffect(() => {
    const active = localStorage.getItem("verde_active_chat");

    if (active) {
        try {
        const chat = JSON.parse(active);

        setChatId(chat.id);
        setMessages(chat.messages);
        localStorage.removeItem("verde_active_chat");
        } catch {
        localStorage.removeItem("verde_active_chat");
        }
    } else {
        setChatId(crypto.randomUUID());
    }
    }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(message: string) {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || loading) return;

    setInput("");

    setMessages((previous) => [
      ...previous,
      { role: "user", content: trimmedMessage },
    ]);

    setLoading(true);

    try {
      const response = await fetch("/api/ai/stylist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: trimmedMessage }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      const updatedMessages = [
  ...messages,
  { role: "user" as const, content: trimmedMessage },
  {
    role: "assistant" as const,
    content: data.reply,
    recommendations: data.recommendations || [],
  },
];

setMessages(updatedMessages);

saveChat({
  id: chatId,
  title:
    updatedMessages.find((m) => m.role === "user")?.content.slice(0, 55) ||
    "VERDÉ Styling Conversation",
  messages: updatedMessages.map((m) => ({
    role: m.role,
    content: m.content,
  })),
  updatedAt: new Date().toISOString(),
});
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Please try again in a moment.";

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: errorMessage,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendMessage(input);
  }

function startNewChat() {
  if (loading) return;

  setMessages([]);
  setInput("");
  setChatId(crypto.randomUUID());
} 

  return (
    <main className="min-h-screen bg-[#f8f7f2] text-[#252b23]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#e8e6dc] bg-[#f8f7f2]/95 backdrop-blur">
        <div className="mx-auto flex h-[76px] max-w-[1200px] items-center justify-between px-5 md:px-8">
          <Link
            href="/"
            className="font-serif text-[27px] tracking-[0.18em]"
          >
            VERDÉ
          </Link>

          <div className="hidden items-center gap-2 text-[11px] tracking-[0.18em] text-[#75836b] sm:flex">
            <Sparkles size={15} />
            YOUR PERSONAL STYLIST
          </div>

          <div className="flex items-center gap-4">
            <Link
  href="/stylist/history"
  className="text-xs text-[#77796f] transition hover:text-[#252b23]"
>
  Chat history
</Link>
            <button
              onClick={startNewChat}
              disabled={loading}
              className="flex items-center gap-2 text-xs text-[#77796f] transition hover:text-[#252b23] disabled:opacity-40"
            >
              <RefreshCw size={15} />
              <span className="hidden sm:inline">New chat</span>
            </button>

            <Link
              href="/shop"
              className="flex items-center gap-2 text-xs tracking-wide hover:text-[#75836b]"
            >
              <ShoppingBag size={17} />
              <span className="hidden sm:inline">Shop</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="mx-auto flex min-h-[calc(100vh-76px)] max-w-[1200px] flex-col px-4 md:px-8">
        {messages.length === 0 ? (
          /* Welcome screen */
          <section className="flex flex-1 flex-col items-center justify-center py-14 md:py-20">
            <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-full bg-[#e9ede4] text-[#75836b]">
              <Sparkles size={25} strokeWidth={1.4} />
            </div>

            <span className="mb-4 text-[10px] tracking-[0.3em] text-[#75836b]">
              THE VERDÉ EXPERIENCE
            </span>

            <h1 className="max-w-[700px] text-center font-serif text-4xl leading-tight md:text-6xl">
              Your style.
              <br />
              <span className="italic text-[#75836b]">
                Thoughtfully curated.
              </span>
            </h1>

            <p className="mt-6 max-w-[480px] text-center text-sm leading-7 text-[#77796f]">
              Meet your personal AI stylist. Tell us what you're looking
              for, and we'll help you discover pieces that feel
              unmistakably you.
            </p>

            {/* Suggestions */}
            <div className="mt-12 w-full max-w-[760px]">
              <p className="mb-4 text-center text-[10px] tracking-[0.2em] text-[#77796f]">
                WHAT CAN I HELP YOU WITH?
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion.title}
                    onClick={() => sendMessage(suggestion.prompt)}
                    disabled={loading}
                    className="group rounded-xl border border-[#e8e6dc] bg-white/60 p-5 text-left transition duration-200 hover:border-[#a5b19a] hover:bg-white disabled:opacity-50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-lg">
                        {suggestion.title}
                      </span>
                      <span className="text-[#75836b] transition-transform group-hover:translate-x-1">
                        →
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-[#77796f]">
                      {suggestion.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-12 flex items-center gap-2 text-[10px] tracking-wide text-[#92958a]">
              <Leaf size={13} />
              CONSCIOUS STYLE STARTS HERE
            </div>
          </section>
        ) : (
          /* Conversation */
          <section className="mx-auto flex w-full max-w-[850px] flex-1 flex-col py-10">
            <div className="mb-8 flex items-center gap-3 border-b border-[#e8e6dc] pb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e9ede4] text-[#75836b]">
                <Sparkles size={19} />
              </div>

              <div>
                <p className="font-serif text-lg">VERDÉ Stylist</p>
                <p className="text-[10px] tracking-wide text-[#77796f]">
                  YOUR PERSONAL FASHION ASSISTANT
                </p>
              </div>
            </div>

            <div className="flex-1 space-y-8">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e9ede4] text-[#75836b]">
                      <Sparkles size={15} />
                    </div>
                  )}

                  <div className="max-w-[90%] sm:max-w-[85%]">
                    <div
                      className={`rounded-2xl px-5 py-4 text-sm leading-7 ${
                        message.role === "user"
                          ? "rounded-tr-sm bg-[#75836b] text-white"
                          : "rounded-tl-sm border border-[#e8e6dc] bg-white text-[#353b32]"
                      }`}
                    >
                      {message.content}
                    </div>

                    {/* Product recommendations */}
                    {message.recommendations &&
                      message.recommendations.length > 0 && (
                        <div className="mt-5">
                          <p className="mb-4 text-[10px] tracking-[0.2em] text-[#75836b]">
                            CURATED FOR YOU
                          </p>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {message.recommendations.map((product) => (
                              <Link
                                href={`/products/${product.slug}`}
                                key={product.id}
                                className="group overflow-hidden rounded-xl border border-[#e8e6dc] bg-white transition hover:-translate-y-1 hover:shadow-md"
                              >
                                <div className="relative aspect-[4/3] overflow-hidden bg-[#eeeee7]">
                                  {product.image ? (
                                    <img
                                      src={product.image}
                                      alt={product.name}
                                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                    />
                                  ) : (
                                    <div className="flex h-full items-center justify-center text-sm text-[#92958a]">
                                      VERDÉ
                                    </div>
                                  )}

                                  <span className="absolute left-3 top-3 bg-[#f8f7f2]/90 px-3 py-1 text-[9px] tracking-wider">
                                    VERDÉ PICK
                                  </span>
                                </div>

                                <div className="p-4">
                                  <p className="text-[9px] tracking-[0.18em] text-[#92958a]">
                                    {product.category.toUpperCase()}
                                  </p>

                                  <h3 className="mt-2 font-serif text-lg">
                                    {product.name}
                                  </h3>

                                  <p className="mt-2 line-clamp-3 text-xs leading-6 text-[#77796f]">
                                    {product.reason}
                                  </p>

                                  <div className="mt-4 flex items-center justify-between border-t border-[#e8e6dc] pt-3">
                                    <span className="text-sm font-medium">
                                      ₹
                                      {product.price.toLocaleString("en-IN")}
                                    </span>

                                    <span className="flex items-center gap-1 text-[10px] tracking-wide text-[#75836b]">
                                      VIEW PRODUCT
                                      <span>→</span>
                                    </span>
                                  </div>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e9ede4] text-[#75836b]">
                    <Sparkles size={15} />
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl rounded-tl-sm border border-[#e8e6dc] bg-white px-5 py-4 text-xs text-[#77796f]">
                    <LoaderCircle
                      size={15}
                      className="animate-spin text-[#75836b]"
                    />
                    Curating your look...
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          </section>
        )}

        {/* Message input */}
        <div className="sticky bottom-0 z-20 mx-auto w-full max-w-[850px] bg-[#f8f7f2] pb-5 pt-4">
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-3 rounded-2xl border border-[#dedfd4] bg-white px-4 py-3 shadow-sm transition focus-within:border-[#75836b]"
          >
            <MessageCircle
              size={19}
              className="shrink-0 text-[#92958a]"
            />

            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Tell me what you're looking for..."
              maxLength={1000}
              disabled={loading}
              className="min-w-0 flex-1 bg-transparent text-sm text-[#252b23] outline-none placeholder:text-[#a0a196] disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#75836b] text-white transition hover:bg-[#5e6d55] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <ArrowUp size={19} />
              )}
            </button>
          </form>

          <p className="mt-3 text-center text-[9px] tracking-wide text-[#92958a]">
            AI-GENERATED SUGGESTIONS · DISCOVER YOUR STYLE CONSCIOUSLY
          </p>
        </div>
      </div>
    </main>
  );
}
