import { ChatLoader } from "@/components/chat/chat-loader";

export default function EmbedPage({ searchParams }: { searchParams: { config?: string } }) {
  const encoded = Array.isArray(searchParams.config) ? searchParams.config[0] : searchParams.config ?? "";

  return (
    <main className="min-h-screen bg-transparent">
      <ChatLoader encoded={encoded} variant="embed" />
    </main>
  );
}
