"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Globe, LineChart, MessageCircle, Plus, Sparkles, Trash2, Wand2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton } from "@/components/copy-button";
import {
  type AgentFaq,
  type AgentPersona,
  type AgentRecord,
  createEmptyAgent,
  createRecordFromPersona,
  toRuntimeConfig
} from "@/lib/agents";
import { encodeConfig } from "@/lib/config";
import { cn, generateId, toTitleCase } from "@/lib/utils";
import { ChatPreview } from "@/components/chat/chat-preview";

const STORAGE_KEY = "agentic-dashboard::agents";

type StorageShape = {
  agents: AgentRecord[];
};

export default function DashboardPage() {
  const [agents, setAgents] = useState<AgentRecord[]>([]);
  const [persona, setPersona] = useState<AgentPersona>(createEmptyAgent);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as StorageShape;
      if (parsed?.agents?.length) {
        setAgents(parsed.agents);
        setSelectedAgentId(parsed.agents[0].id);
      }
    } catch (error) {
      console.warn("Failed to restore agents from storage", error);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const payload: StorageShape = { agents };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [agents]);

  useEffect(() => {
    setPersona(createEmptyAgent());
  }, []);

  const selectedAgent = useMemo(
    () => agents.find((agent) => agent.id === selectedAgentId) ?? agents[0] ?? null,
    [agents, selectedAgentId]
  );

  const encodedConfig = useMemo(() => {
    if (!selectedAgent) return "";
    return encodeConfig(toRuntimeConfig(selectedAgent));
  }, [selectedAgent]);

  const embedUrl = selectedAgent ? `https://agentic-c169372a.vercel.app/embed?config=${encodedConfig}` : "";
  const landingUrl = selectedAgent ? `https://agentic-c169372a.vercel.app/chat?config=${encodedConfig}` : "";
  const iframeSnippet = selectedAgent
    ? `<iframe src="${embedUrl}" style="width:360px;height:600px;border:none;border-radius:16px;" loading="lazy"></iframe>`
    : "";

  const handlePersonaChange = <K extends keyof AgentPersona>(key: K, value: AgentPersona[K]) => {
    setPersona((prev) => ({ ...prev, [key]: value }));
  };

  const handleFaqChange = (id: string, key: keyof AgentFaq, value: string) => {
    setPersona((prev) => ({
      ...prev,
      faqs: prev.faqs.map((faq) => (faq.id === id ? { ...faq, [key]: value } : faq))
    }));
  };

  const handleAddFaq = () => {
    setPersona((prev) => ({
      ...prev,
      faqs: [
        ...prev.faqs,
        {
          id: generateId("faq"),
          question: "",
          answer: ""
        }
      ]
    }));
  };

  const handleRemoveFaq = (id: string) => {
    setPersona((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((faq) => faq.id !== id)
    }));
  };

  const handleResetPersona = () => {
    setPersona(createEmptyAgent());
  };

  const handleSaveAgent = () => {
    setAgents((prev) => {
      const record = createRecordFromPersona({ ...persona, id: generateId() });
      const list = [record, ...prev].slice(0, 8);
      setSelectedAgentId(record.id);
      return list;
    });
    handleResetPersona();
  };

  const handleDeleteAgent = (id: string) => {
    setAgents((prev) => {
      const updated = prev.filter((agent) => agent.id !== id);
      if (selectedAgentId === id) {
        setSelectedAgentId(updated[0]?.id ?? null);
      }
      return updated;
    });
  };

  return (
    <main className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-70">
        <div className="absolute -top-64 right-0 h-[600px] w-[600px] rounded-full bg-brand/30 blur-[160px]" />
        <div className="absolute -bottom-80 left-0 h-[700px] w-[700px] rounded-full bg-fuchsia-500/20 blur-[200px]" />
      </div>
      <section className="mx-auto flex max-w-7xl flex-col gap-10 px-6 pb-16 pt-12 lg:pt-16">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            <Badge className="bg-brand/20 text-brand-foreground">Agentic Studio</Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-100 lg:text-5xl">
              Launch branded chat agents that feel on-brand from day zero
            </h1>
            <p className="max-w-2xl text-base text-slate-300">
              Craft your AI concierge, sync it with your tone of voice, drop the embed snippet on your site, and start
              converting visitors into paying customers. Every agent comes with analytics, billing, and lead capture out of
              the box.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button icon={<Sparkles className="h-4 w-4" />}>Start from smart template</Button>
              <Button variant="ghost" className="hover:text-white" icon={<Globe className="h-4 w-4" />}>
                See live agent gallery
              </Button>
            </div>
          </div>
          <Card className="max-w-sm border border-brand/30 bg-slate-900/70 p-6 shadow-card">
            <div className="flex items-center gap-3 text-sm text-brand-foreground">
              <MessageCircle className="h-5 w-5" />
              <span>Live conversion feed</span>
            </div>
            <p className="mt-3 text-3xl font-semibold text-white">+38%</p>
            <p className="text-sm text-slate-400">Average lift in captured leads after deploying Agentic bots.</p>
            <div className="mt-6 flex items-center gap-2 text-sm text-slate-300">
              <ArrowRight className="h-4 w-4" />
              <span>Share the widget link and go live in under 2 minutes.</span>
            </div>
          </Card>
        </header>

        <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Growth snapshot</h2>
                <LineChart className="h-5 w-5 text-brand" />
              </div>
              <div className="mt-4 grid gap-4">
                <Metric label="Active agents" value={agents.length.toString()} trend="+3 this week" />
                <Metric label="Monthly conversations" value={formatNumber(sum(agents.map((agent) => agent.stats.conversations)))} trend="+22%" />
                <Metric
                  label="Leads captured"
                  value={formatNumber(sum(agents.map((agent) => agent.stats.leadsCaptured)))}
                  trend="Top plan: Scale"
                />
                <Metric
                  label="Average CSAT"
                  value={agents.length ? `${average(agents.map((agent) => agent.stats.csat)).toFixed(2)}/5` : "—"}
                  trend="AI assisted"
                />
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Your agents</h2>
                <Badge className="bg-brand/20 text-brand-foreground">Workspace</Badge>
              </div>
              <div className="mt-4 space-y-3">
                {agents.length === 0 && <p className="text-sm text-slate-400">Save your first agent to see it here.</p>}
                {agents.map((agent) => (
                  <button
                    key={agent.id}
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={cn(
                      "w-full rounded-2xl border border-transparent bg-slate-900/60 p-4 text-left transition hover:border-brand/40",
                      selectedAgent?.id === agent.id && "border-brand/60 bg-brand/15 shadow-card"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-white">{agent.agentName}</p>
                        <p className="text-xs uppercase tracking-wide text-slate-400">{agent.businessName}</p>
                      </div>
                      <Badge className="bg-slate-800/70 text-slate-200">{agent.plan}</Badge>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                      <span>{agent.stats.conversations} convos</span>
                      <span>{agent.stats.leadsCaptured} leads</span>
                      <span>{agent.stats.csat.toFixed(1)} CSAT</span>
                    </div>
                  </button>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-lg font-semibold text-white">Upgrade & billing</h2>
              <p className="mt-2 text-sm text-slate-400">
                Unlock advanced routing, sentiment analysis, and CRM pushes with the <span className="text-brand">Scale</span> plan.
              </p>
              <div className="mt-4 space-y-2 text-sm text-slate-300">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-brand" />
                  Priority automation recipes
                </div>
                <div className="flex items-center gap-2">
                  <Wand2 className="h-4 w-4 text-fuchsia-400" />
                  Voice + multimodal agents
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-emerald-400" />
                  Unlimited domains & languages
                </div>
              </div>
              <Button className="mt-6 w-full" variant="primary">
                Review pricing deck
              </Button>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white">Design your agent</h2>
                  <p className="text-sm text-slate-400">Personalize messaging, tone, and lead capture in under 60 seconds.</p>
                </div>
                <Button variant="ghost" onClick={handleResetPersona} icon={<Wand2 className="h-4 w-4" />}>
                  Reset template
                </Button>
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <Field label="Agent name">
                  <Input value={persona.agentName} onChange={(event) => handlePersonaChange("agentName", event.target.value)} />
                </Field>
                <Field label="Business name">
                  <Input value={persona.businessName} onChange={(event) => handlePersonaChange("businessName", event.target.value)} />
                </Field>
                <Field label="Industry">
                  <Input value={persona.industry} onChange={(event) => handlePersonaChange("industry", toTitleCase(event.target.value))} />
                </Field>
                <Field label="Brand tone">
                  <select
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/50"
                    value={persona.tone}
                    onChange={(event) => handlePersonaChange("tone", event.target.value as AgentPersona["tone"])}
                  >
                    {['Friendly', 'Professional', 'Playful', 'Concise'].map((tone) => (
                      <option key={tone} value={tone} className="bg-slate-950">
                        {tone}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Primary color">
                  <div className="flex items-center gap-3">
                    <Input value={persona.primaryColor} onChange={(event) => handlePersonaChange("primaryColor", event.target.value)} />
                    <input
                      type="color"
                      value={persona.primaryColor}
                      onChange={(event) => handlePersonaChange("primaryColor", event.target.value)}
                      className="h-10 w-10 cursor-pointer rounded-full border border-slate-700 bg-transparent"
                    />
                  </div>
                </Field>
                <Field label="Accent color">
                  <div className="flex items-center gap-3">
                    <Input value={persona.accentColor} onChange={(event) => handlePersonaChange("accentColor", event.target.value)} />
                    <input
                      type="color"
                      value={persona.accentColor}
                      onChange={(event) => handlePersonaChange("accentColor", event.target.value)}
                      className="h-10 w-10 cursor-pointer rounded-full border border-slate-700 bg-transparent"
                    />
                  </div>
                </Field>
                <Field label="Availability">
                  <Input value={persona.availability} onChange={(event) => handlePersonaChange("availability", event.target.value)} />
                </Field>
                <Field label="Lead capture email">
                  <Input value={persona.leadEmail} onChange={(event) => handlePersonaChange("leadEmail", event.target.value)} />
                </Field>
                <Field label="Avatar URL">
                  <Input value={persona.avatarUrl} onChange={(event) => handlePersonaChange("avatarUrl", event.target.value)} />
                </Field>
                <Field label="Flag opportunities">
                  <div className="flex items-center gap-3 text-sm text-slate-300">
                    <input
                      id="captureLeads"
                      type="checkbox"
                      checked={persona.captureLeads}
                      onChange={(event) => handlePersonaChange("captureLeads", event.target.checked)}
                      className="h-4 w-4 rounded border border-slate-700 bg-slate-900 text-brand focus:ring-brand"
                    />
                    <label htmlFor="captureLeads">Capture leads and send to {persona.leadEmail || "your inbox"}</label>
                  </div>
                </Field>
              </div>

              <div className="mt-8 space-y-6">
                <Field label="Hero value proposition">
                  <Textarea
                    rows={2}
                    value={persona.valueProposition}
                    onChange={(event) => handlePersonaChange("valueProposition", event.target.value)}
                  />
                </Field>
                <Field label="Welcome message">
                  <Textarea
                    rows={2}
                    value={persona.welcomeMessage}
                    onChange={(event) => handlePersonaChange("welcomeMessage", event.target.value)}
                  />
                </Field>
                <Field label="Knowledge base prompt">
                  <Textarea
                    rows={4}
                    value={persona.prompt}
                    onChange={(event) => handlePersonaChange("prompt", event.target.value)}
                  />
                </Field>
              </div>

              <div className="mt-8 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-white">Key FAQs</h3>
                  <Button variant="secondary" icon={<Plus className="h-4 w-4" />} onClick={handleAddFaq}>
                    Add FAQ
                  </Button>
                </div>
                <div className="space-y-4">
                  {persona.faqs.map((faq) => (
                    <div key={faq.id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                      <Field label="Question">
                        <Input
                          value={faq.question}
                          onChange={(event) => handleFaqChange(faq.id, "question", event.target.value)}
                        />
                      </Field>
                      <Field label="Answer" className="mt-3">
                        <Textarea
                          rows={2}
                          value={faq.answer}
                          onChange={(event) => handleFaqChange(faq.id, "answer", event.target.value)}
                        />
                      </Field>
                      <div className="mt-3 flex justify-end">
                        <Button variant="ghost" icon={<Trash2 className="h-4 w-4" />} onClick={() => handleRemoveFaq(faq.id)}>
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                  {persona.faqs.length === 0 && <p className="text-sm text-slate-400">Add FAQs to teach your agent brand nuances.</p>}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-300">Publish to push this agent into your workspace.</p>
                  <p className="text-xs text-slate-500">Use the preview pane to sanity check tone and responses.</p>
                </div>
                <Button onClick={handleSaveAgent} className="shadow-card">
                  Publish agent
                </Button>
              </div>
            </Card>

            <Card className="p-8">
              <div className="flex flex-col gap-6 xl:flex-row">
                <div className="w-full xl:w-1/2">
                  <h2 className="text-xl font-semibold text-white">Live preview</h2>
                  <p className="text-sm text-slate-400">
                    Test the copy, tone, and lead flow before you ship. Responses auto-adjust using your knowledge base.
                  </p>
                  <div className="mt-6 overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/60">
                    {selectedAgent ? (
                      <ChatPreview config={toRuntimeConfig(selectedAgent)} />
                    ) : (
                      <div className="flex h-[520px] w-full items-center justify-center text-sm text-slate-500">
                        Save an agent to preview the experience.
                      </div>
                    )}
                  </div>
                </div>
                <div className="w-full xl:w-1/2">
                  <h2 className="text-xl font-semibold text-white">Install in minutes</h2>
                  <p className="text-sm text-slate-400">Drop the iframe snippet on any page or share a hosted chat link.</p>

                  <div className="mt-6 space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wide text-slate-400">
                        <span>Embed snippet</span>
                        {selectedAgent && <CopyButton text={iframeSnippet} label="Copy code" />}
                      </div>
                      <pre className="mt-2 max-h-56 overflow-auto rounded-2xl bg-slate-950/80 p-4 text-xs text-slate-200">
                        {iframeSnippet}
                      </pre>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wide text-slate-400">
                        <span>Shareable chat link</span>
                        {selectedAgent && <CopyButton text={landingUrl} label="Copy url" />}
                      </div>
                      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-200">
                        {landingUrl || "Select an agent"}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wide text-slate-400">
                        <span>Embed iframe url</span>
                        {selectedAgent && <CopyButton text={embedUrl} label="Copy url" />}
                      </div>
                      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-200">
                        {embedUrl || "Select an agent"}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 text-sm text-slate-300">
                      <p className="font-medium text-slate-200">How billing works</p>
                      <ul className="mt-2 list-disc space-y-1 pl-5">
                        <li>Every agent includes 1,000 AI-powered messages per month.</li>
                        <li>Pay-as-you-scale pricing: $49 per workspace + usage metering.</li>
                        <li>Realtime dashboards refresh every 60 seconds.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </main>
  );
}

function Metric({ label, value, trend }: { label: string; value: string; trend: string }) {
  return (
    <div>
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-white">{value}</p>
      <p className="text-xs text-emerald-400">{trend}</p>
    </div>
  );
}

function Field({
  label,
  children,
  className
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex flex-col gap-2", className)}>
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</span>
      {children}
    </label>
  );
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return sum(values) / values.length;
}

function formatNumber(value: number): string {
  return value.toLocaleString();
}
