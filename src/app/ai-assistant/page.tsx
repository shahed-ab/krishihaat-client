"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertCircle, LogIn, MapPin, RotateCcw, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSession";
import { formatCurrency, formatDate } from "@/lib/format";
import { aiService } from "@/services";
import type { Batch } from "@/types";

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "error";
  text: string;
  recommendedBatches?: Batch[];
  retryPrompt?: string;
}

const QUICK_PROMPTS = [
  "I need 10 kg of good mango",
  "What winter vegetables are open?",
  "Show me Sundarbans honey",
  "How should I store fresh mangoes?",
];

export default function AiAssistantPage() {
  const { user, isLoading: isSessionLoading } = useSession();
  const isBuyer = user?.role === "user";
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function sendMessage(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading || !isBuyer) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await aiService.askAssistant(trimmed);
      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        text: response.reply,
        recommendedBatches: response.recommendedBatches,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const errText =
        err instanceof Error
          ? err.message
          : "AI is busy right now. Please try again.";
      toast.error(errText);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: "error",
        text: errText,
        retryPrompt: trimmed,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex items-center gap-3.5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-card bg-secondary/20 text-primary">
          <Sparkles className="size-6" />
        </span>
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">
            KrishiHaat Harvest Assistant
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Ask me about crops, seasons and open batches
          </p>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-border bg-card shadow-sm">
        <div className="max-h-[620px] min-h-[400px] space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* Initial Welcome Message */}
          <div className="flex items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Sparkles className="size-4" />
            </span>
            <div className="max-w-2xl rounded-card border border-border bg-background/60 p-4">
              <p className="text-sm leading-relaxed text-foreground">
                Assalamu Alaikum! I can help you compare live harvest batches,
                check what is in peak season across Bangladesh, or share storage
                tips for fresh produce. Try one of these quick prompts or ask
                your own question below.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isLoading || !isBuyer}
                    onClick={() => sendMessage(prompt)}
                    className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              {!isSessionLoading && !user && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-button border border-border bg-card px-3.5 py-2.5 text-xs text-muted-foreground">
                  <span>Sign in as a buyer to chat with the AI Harvest Assistant.</span>
                  <Link href="/login?redirect=%2Fai-assistant">
                    <Button size="xs" className="gap-1.5 font-semibold">
                      <LogIn className="size-3.5" />
                      Login
                    </Button>
                  </Link>
                </div>
              )}
              {!isSessionLoading && user && !isBuyer && (
                <div className="mt-4 rounded-button border border-border bg-card px-3.5 py-2.5 text-xs text-muted-foreground">
                  The AI Harvest Assistant chat is available for buyer accounts. Operators can use AI batch description and price tools from{" "}
                  <Link
                    href="/dashboard/operator/add-batch"
                    className="font-semibold text-primary hover:underline"
                  >
                    Add Batch
                  </Link>
                  .
                </div>
              )}
            </div>
          </div>

          {/* Conversation Messages */}
          {messages.map((msg) => {
            if (msg.role === "user") {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-md rounded-card bg-primary px-4 py-2.5 text-sm text-primary-foreground shadow-xs">
                    {msg.text}
                  </div>
                </div>
              );
            }

            if (msg.role === "error") {
              return (
                <div key={msg.id} className="flex items-start gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                    <AlertCircle className="size-4" />
                  </span>
                  <div className="flex flex-wrap items-center gap-3 rounded-card border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    <span>{msg.text}</span>
                    {msg.retryPrompt && (
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => sendMessage(msg.retryPrompt!)}
                        className="border-destructive/40 bg-card text-destructive hover:bg-destructive/10"
                      >
                        <RotateCcw className="size-3" />
                        Retry
                      </Button>
                    )}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Sparkles className="size-4" />
                </span>
                <div className="min-w-0 flex-1 rounded-card border border-border bg-background/60 p-4">
                  <p className="text-sm leading-relaxed text-foreground">
                    {msg.text}
                  </p>

                  {msg.recommendedBatches &&
                    msg.recommendedBatches.length > 0 && (
                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {msg.recommendedBatches.map((batch) => (
                          <div
                            key={batch._id}
                            className="flex flex-col overflow-hidden rounded-card border border-border bg-card shadow-xs"
                          >
                            <div className="relative h-32 w-full bg-muted">
                              <Image
                                src={batch.image}
                                alt={batch.title}
                                fill
                                sizes="(max-width: 640px) 100vw, 240px"
                                className="object-cover"
                              />
                            </div>
                            <div className="flex flex-1 flex-col p-3">
                              <div className="flex items-center justify-between gap-1 text-[11px]">
                                <span className="truncate font-semibold text-primary">
                                  {batch.cropName}
                                </span>
                                <span className="shrink-0 text-muted-foreground">
                                  {batch.availableKg} kg left
                                </span>
                              </div>
                              <p className="mt-1 line-clamp-1 font-heading text-sm font-bold text-foreground">
                                {batch.title}
                              </p>
                              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                                <MapPin className="size-3 shrink-0" />
                                {batch.district} ·{" "}
                                {formatDate(batch.harvestDate)}
                              </p>
                              <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                                <span className="font-heading text-sm font-bold text-foreground">
                                  {formatCurrency(batch.pricePerKg)}/kg
                                </span>
                                <Link href={`/batches/${batch._id}`}>
                                  <Button size="xs">View Details</Button>
                                </Link>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Sparkles className="size-4" />
              </span>
              <div className="flex items-center gap-1.5 rounded-card border border-border bg-background/60 px-4 py-3">
                <span className="size-2 animate-bounce rounded-full bg-primary [animation-delay:-0.2s]" />
                <span className="size-2 animate-bounce rounded-full bg-primary [animation-delay:-0.1s]" />
                <span className="size-2 animate-bounce rounded-full bg-primary" />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2.5 border-t border-border bg-background/60 p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading || !isBuyer}
            placeholder={
              !isSessionLoading && !isBuyer
                ? "Sign in as a buyer to ask a question..."
                : "Ask about seasonal crops, districts, or open batches..."
            }
            className="h-10 flex-1 rounded-button border border-input bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
          />
          <Button
            type="submit"
            disabled={isLoading || !isBuyer || !input.trim()}
            className="h-10 gap-1.5 px-4 font-semibold"
          >
            <span>Send</span>
            <Send className="size-3.5" />
          </Button>
        </form>
      </div>
    </div>
  );
}
