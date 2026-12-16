import { ChatClient } from "@/components/ChatClient";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "Private Chat" };
export const dynamic = "force-dynamic";

export default function ChatPage() {
  const t = dict(getLocale());
  return (
    <div className="wrap py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <div className="chip">{t.chat.chip}</div>
        <h1 className="h1 mt-4">
          {t.chat.title1}
          <br />
          <span className="text-gold-300">{t.chat.title2}</span>
        </h1>
        <p className="muted mt-4">{t.chat.sub}</p>
        <div className="mt-8">
          <ChatClient t={t} />
        </div>
      </div>
    </div>
  );
}
