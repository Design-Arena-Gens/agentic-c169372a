"use client";

import { useMemo, useState } from "react";
import { Loader2, Send, Sparkles } from "lucide-react";

import type { AgentRuntimeConfig } from "@/lib/agents";
import { cn, generateId } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type ChatRuntimeVariant = "embed" | "preview" | "page";

export type ChatRuntimeProps = {
  config: AgentRuntimeConfig;
  variant?: ChatRuntimeVariant;
};

type Message = {
  id: string;
  role: "assistant" | "user" | "system";
  content: string;
};

type LeadState = "idle" | "collecting" | "submitted";

export function ChatRuntime({ config, variant = "embed" }: ChatRuntimeProps) {
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [leadState, setLeadState] = useState<LeadState>("idle");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: generateId("msg"),
      role: "assistant",
      content: config.welcomeMessage || `Hi! I am ${config.agentName}, your ${config.industry} concierge.`
    }
  ]);
  const [leadForm, setLeadForm] = useState({ name: "", email: "", notes: "" });

  const shouldShowLeadForm = useMemo(() => {
    if (!config.captureLeads || leadState === "submitted") return false;
    const userTurns = messages.filter((message) => message.role === "user").length;
    return userTurns >= 2 || leadState === "collecting";
  }, [config.captureLeads, leadState, messages]);

  const assistantColor = useMemo(() => config.primaryColor || "#4F46E5", [config.primaryColor]);
  const accentGradient = useMemo(
    () => ({
      background: `linear-gradient(135deg, ${assistantColor}, ${config.accentColor})`
    }),
    [assistantColor, config.accentColor]
  );

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMessage: Message = { id: generateId("msg"), role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsThinking(true);

    setTimeout(() => {
      const reply = createAgentReply(config, userMessage.content, messages);
      setMessages((prev) => [
        ...prev,
        {
          id: generateId("msg"),
          role: "assistant",
          content: reply
        }
      ]);
      setIsThinking(false);
      if (config.captureLeads) {
        setLeadState("collecting");
      }
    }, 650 + Math.random() * 400);
  };

  const handleLeadSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!leadForm.email) return;
    setLeadState("submitted");
    setMessages((prev) => [
      ...prev,
      {
        id: generateId("msg"),
        role: "assistant",
        content: `Thanks ${leadForm.name || "there"}! I just sent your information to our team. Expect a reply at ${leadForm.email} within a few hours.`
      }
    ]);
  };

  return (
    <div
      className={cn(
        "flex h-full flex-col",
        variant === "page" && "min-h-[calc(100vh-4rem)]",
        variant === "preview" && "h-[520px]"
      )}
      style={{ borderTopColor: assistantColor }}
    >
      <header className="flex items-center justify-between border-b border-slate-800/80 bg-slate-950/70 px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-white">{config.agentName}</p>
          <p className="text-xs text-slate-400">{config.businessName} · {config.industry}</p>
        </div>
        <span className="rounded-full bg-slate-800/80 px-3 py-1 text-xs text-slate-300">Powered by Agentic</span>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto bg-slate-950/40 p-5">
        {messages.map((message) => (
          <div key={message.id} className={cn("flex", message.role === "assistant" ? "justify-start" : "justify-end")}> 
            <div
              className={cn(
                "max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                message.role === "assistant"
                  ? "bg-slate-900/80 text-slate-100 shadow-inner"
                  : "bg-brand text-white"
              )}
              style={message.role === "assistant" ? { borderLeft: `3px solid ${assistantColor}` } : accentGradient}
            >
              {message.content}
            </div>
          </div>
        ))}
        {isThinking && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>Thinking...</span>
          </div>
        )}

        {shouldShowLeadForm && leadState !== "submitted" && (
          <div className="rounded-2xl border border-brand/40 bg-brand/10 p-4 text-sm text-slate-100">
            <p className="font-medium">Want a tailored demo?</p>
            <p className="mt-1 text-xs text-slate-300">
              Drop your details and the {config.businessName} team will reach out within one business day.
            </p>
            <form className="mt-4 space-y-3" onSubmit={handleLeadSubmit}>
              <input
                type="text"
                placeholder="Name"
                value={leadForm.name}
                onChange={(event) => setLeadForm((prev) => ({ ...prev, name: event.target.value }))}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-100 focus:border-brand focus:outline-none"
              />
              <input
                type="email"
                placeholder="Email"
                required
                value={leadForm.email}
                onChange={(event) => setLeadForm((prev) => ({ ...prev, email: event.target.value }))}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-100 focus:border-brand focus:outline-none"
              />
              <textarea
                placeholder="What should we prepare for the call?"
                value={leadForm.notes}
                onChange={(event) => setLeadForm((prev) => ({ ...prev, notes: event.target.value }))}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-100 focus:border-brand focus:outline-none"
                rows={2}
              />
              <Button type="submit" className="w-full text-xs" icon={<Sparkles className="h-3.5 w-3.5" />}>
                Send to {config.businessName}
              </Button>
            </form>
          </div>
        )}
      </div>

      <div className="border-t border-slate-800/80 bg-slate-950/70 p-4">
        <div className="flex items-center gap-3">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask anything about pricing, onboarding, integrations..."
            className="flex-1 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand focus:outline-none"
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                handleSend();
              }
            }}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isThinking}
            className="rounded-full px-3"
            icon={<Send className="h-4 w-4" />}
          />
        </div>
      </div>
    </div>
  );
}

function createAgentReply(config: AgentRuntimeConfig, prompt: string, history: Message[]): string {
  const normalizedPrompt = prompt.toLowerCase();

  const matchingFaq = config.faqs
    ?.map((faq) => ({
      faq,
      score: scoreSimilarity(normalizedPrompt, faq.question)
    }))
    .sort((a, b) => b.score - a.score)
    .find((entry) => entry.score > 0.18);

  const tonePrefix = getTonePrefix(config.tone);

  if (matchingFaq) {
    return `${tonePrefix}${matchingFaq.faq.answer}\n\nDoes that help, or should I share more context from our playbook?`;
  }

  if (normalizedPrompt.includes("price") || normalizedPrompt.includes("cost")) {
    return `${tonePrefix}Our plans start at $49/month with usage-based expansions. Most teams choose the Pro plan for deeper automations, and we can spin up a pilot in a day.`;
  }

  const previousLead = history.some((message) => message.role === "assistant" && message.content.includes("reach out"));
  if (!previousLead && config.captureLeads && normalizedPrompt.includes("demo")) {
    return `${tonePrefix}I'd love to line up a tailored walkthrough. Share your best email and team size, and I'll coordinate time with the founders.`;
  }

  return `${tonePrefix}${config.valueProposition} Let me know if you want templates, integration guides, or a recorded tour.`;
}

function scoreSimilarity(prompt: string, question: string): number {
  const normalizedQuestion = question.toLowerCase();
  const promptTokens = prompt.split(/[^a-z0-9]+/).filter(Boolean);
  const questionTokens = normalizedQuestion.split(/[^a-z0-9]+/).filter(Boolean);
  if (!promptTokens.length || !questionTokens.length) return 0;

  const matches = promptTokens.filter((token) => questionTokens.includes(token)).length;
  return matches / Math.max(questionTokens.length, 1);
}

function getTonePrefix(tone: AgentRuntimeConfig["tone"]): string {
  switch (tone) {
    case "Professional":
      return "Absolutely. ";
    case "Playful":
      return "You got it! ";
    case "Concise":
      return "Sure — ";
    case "Friendly":
    default:
      return "Happy to help! ";
  }
}
