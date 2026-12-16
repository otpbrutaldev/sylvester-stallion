import type { Booking, ChatMessage, ChatThread, ContactMessage, Giveaway, MeetGreet } from "@/lib/types";
import type { SiteContent } from "@/lib/content";

export interface ThreadWithMessages extends ChatThread {
  messages: ChatMessage[];
}

export interface AdminData {
  backend: string;
  bookings: Booking[];
  meetGreets: MeetGreet[];
  threads: ThreadWithMessages[];
  contact: ContactMessage[];
  giveaways: Giveaway[];
  content: SiteContent;
}
