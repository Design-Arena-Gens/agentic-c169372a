"use client";

import type { AgentRuntimeConfig } from "@/lib/agents";
import { ChatRuntime } from "./chat-runtime";

export function ChatPreview({ config }: { config: AgentRuntimeConfig }) {
  return (
    <div className="h-[520px] w-full bg-slate-950/70">
      <ChatRuntime config={config} variant="preview" />
    </div>
  );
}
