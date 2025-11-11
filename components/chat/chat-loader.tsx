"use client";

import { useEffect, useState } from "react";

import type { AgentRuntimeConfig } from "@/lib/agents";
import { decodeConfig } from "@/lib/config";
import { ChatRuntime, type ChatRuntimeVariant } from "./chat-runtime";

export function ChatLoader({ encoded, variant = "embed" }: { encoded: string; variant?: ChatRuntimeVariant }) {
  const [config, setConfig] = useState<AgentRuntimeConfig | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!encoded) {
      setError("Missing configuration payload.");
      return;
    }
    try {
      const decoded = decodeConfig(encoded);
      setConfig(decoded);
    } catch (err) {
      console.error("Failed to decode agent config", err);
      setError("We couldn't load this agent.");
    }
  }, [encoded]);

  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 bg-slate-950/70 p-6 text-center text-sm text-slate-300">
        <p className="font-medium text-slate-100">Agent unavailable</p>
        <p>{error}</p>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="flex h-full items-center justify-center bg-slate-950/70 text-sm text-slate-300">
        Loading agent...
      </div>
    );
  }

  return <ChatRuntime config={config} variant={variant} />;
}
