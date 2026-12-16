import { ChatClient } from "@/components/ChatClient";

export const metadata = { title: "Private Chat" };

export default function ChatPage() {
  return (
    <div className="wrap py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <div className="chip">Private</div>
        <h1 className="h1 mt-4">
          Straight to the desk.<br />
          <span className="text-gold-300">No public feed.</span>
        </h1>
        <p className="muted mt-4">
          One thread per person. Your thread ID is saved on this device — keep the
          link if you switch browsers.
        </p>
        <div className="mt-8">
          <ChatClient />
        </div>
      </div>
    </div>
  );
}
