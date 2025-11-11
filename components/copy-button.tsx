"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

type CopyButtonProps = {
  text: string;
  label?: string;
  variant?: "primary" | "secondary" | "ghost";
};

export function CopyButton({ text, label = "Copy", variant = "secondary" }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy", error);
    }
  };

  return (
    <Button onClick={handleCopy} variant={variant} icon={copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}>
      {copied ? "Copied" : label}
    </Button>
  );
}
