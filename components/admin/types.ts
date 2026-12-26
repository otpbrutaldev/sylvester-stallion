import type { ChatMessage, ChatThread, ContactMessage, Giveaway } from "@/lib/types";
import type { SiteContent } from "@/lib/content";

export interface ThreadWithMessages extends ChatThread {
  messages: ChatMessage[];
}

export interface AdminData {
  backend: string;
  threads: ThreadWithMessages[];
  contact: ContactMessage[];
  giveaways: Giveaway[];
  content: SiteContent;
}
