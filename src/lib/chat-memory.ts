
export type SavedChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type SavedChat = {
  id: string;
  title: string;
  messages: SavedChatMessage[];
  updatedAt: string;
};

const STORAGE_KEY = "verde_ai_conversations";

export function getSavedChats(): SavedChat[] {
  if (typeof window === "undefined") return [];

  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveChat(chat: SavedChat) {
  if (typeof window === "undefined") return;

  const chats = getSavedChats();
  const updated = [
    chat,
    ...chats.filter((item) => item.id !== chat.id),
  ];

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updated.slice(0, 30))
  );
}

export function deleteChat(id: string) {
  if (typeof window === "undefined") return;

  const updated = getSavedChats().filter((chat) => chat.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}
