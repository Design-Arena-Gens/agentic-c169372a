import Link from "next/link";

import { ChatLoader } from "@/components/chat/chat-loader";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function ChatPage({ searchParams }: { searchParams: { config?: string } }) {
  const encoded = Array.isArray(searchParams.config) ? searchParams.config[0] : searchParams.config ?? "";

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-4 py-10">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Badge className="bg-brand/20 text-brand-foreground">Hosted chat</Badge>
          <h1 className="text-3xl font-semibold text-white">Agentic white-label chat</h1>
          <p className="text-sm text-slate-400">
            Share this page directly or embed the lightweight iframe snippet to unlock automated sales support around the
            clock.
          </p>
        </div>
        <Link
          href="/"
          className={cn(
            "inline-flex items-center rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2 text-sm text-slate-100 transition hover:border-brand/40 hover:text-white"
          )}
        >
          Back to dashboard
        </Link>
      </div>

      <div className="min-h-[640px] overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/60 shadow-card">
        <ChatLoader encoded={encoded} variant="page" />
      </div>
    </main>
  );
}
