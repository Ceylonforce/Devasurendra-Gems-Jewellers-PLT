"use client";

import { useState } from "react";
import { CheckCircle2, Star } from "lucide-react";
import { buildFeedbackWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const FEEDBACK_TOPICS = [
  "Overall Experience",
  "Custom Design",
  "Repair & Care",
  "Jewellery Quality",
  "Boutique Visit",
] as const;

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

export function WhatsAppFeedbackForm({
  compact = false,
  onSent,
}: {
  compact?: boolean;
  onSent?: () => void;
}) {
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [topic, setTopic] = useState<string>(FEEDBACK_TOPICS[0]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const displayedRating = hoveredRating ?? rating;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!message.trim()) {
      setError("Please enter a short note about your experience before sending.");
      return;
    }

    setError("");
    const url = buildFeedbackWhatsAppUrl({
      rating,
      topic,
      name,
      message,
    });

    window.open(url, "_blank", "noopener,noreferrer");
    setSent(true);
    onSent?.();
  };

  const handleReset = () => {
    setSent(false);
    setMessage("");
    setError("");
  };

  if (sent) {
    return (
      <div
        className={cn(
          "rounded-2xl border border-foreground/15 bg-foreground/[0.03] text-center",
          compact ? "p-6" : "p-8 sm:p-10"
        )}
      >
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full border border-[#c9a962]/40 bg-[#c9a962]/10 text-[#c9a962]">
          <CheckCircle2 className="size-6" />
        </div>
        <p className="text-base font-medium text-foreground sm:text-lg">
          Opened in WhatsApp — thank you for your feedback!
        </p>
        <p className="mt-2 text-xs leading-relaxed text-foreground/60 sm:text-sm">
          Your message has been prepared for our Galle Fort concierge team. Simply press send in WhatsApp to share it with us.
        </p>
        <button
          type="button"
          onClick={handleReset}
          className="mt-6 inline-flex items-center justify-center rounded-full border border-foreground/20 px-5 py-2 text-xs font-medium uppercase tracking-widest text-foreground transition-colors hover:bg-foreground hover:text-background"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "rounded-2xl border border-foreground/15 bg-foreground/[0.03]",
        compact ? "space-y-4 p-1 border-0 bg-transparent" : "space-y-6 p-6 sm:p-8"
      )}
    >
      {/* Rating selector */}
      <div>
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-foreground/60">
            Your Rating
          </span>
          <span className="text-xs font-medium text-[#c9a962]">
            {displayedRating} / 5
          </span>
        </div>
        <div
          className="flex items-center gap-1.5"
          role="group"
          aria-label="Rating out of 5 stars"
        >
          {[1, 2, 3, 4, 5].map((star) => {
            const active = star <= displayedRating;
            return (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(null)}
                aria-label={`Rate ${star} out of 5 stars`}
                aria-pressed={rating === star}
                className="rounded-lg p-1.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a962]"
              >
                <Star
                  className={cn(
                    "size-6 transition-colors",
                    active
                      ? "fill-[#c9a962] text-[#c9a962]"
                      : "text-foreground/25"
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Topic pills */}
      <div>
        <span className="mb-2.5 block text-[11px] font-medium uppercase tracking-[0.22em] text-foreground/60">
          Topic
        </span>
        <div className="flex flex-wrap gap-2">
          {FEEDBACK_TOPICS.map((item) => {
            const selected = topic === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setTopic(item)}
                aria-pressed={selected}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all",
                  selected
                    ? "border-foreground bg-foreground text-background"
                    : "border-foreground/15 bg-background/60 text-foreground/75 hover:border-foreground/35 hover:text-foreground"
                )}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Name input */}
      <div>
        <label
          htmlFor={compact ? "wa-feedback-name-compact" : "wa-feedback-name"}
          className="mb-2 block text-[11px] font-medium uppercase tracking-[0.22em] text-foreground/60"
        >
          Name
        </label>
        <input
          id={compact ? "wa-feedback-name-compact" : "wa-feedback-name"}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name (optional)"
          className="w-full rounded-xl border border-foreground/15 bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-foreground/40 focus:border-[#c9a962] focus:outline-none"
        />
      </div>

      {/* Feedback textarea */}
      <div>
        <label
          htmlFor={compact ? "wa-feedback-msg-compact" : "wa-feedback-msg"}
          className="mb-2 block text-[11px] font-medium uppercase tracking-[0.22em] text-foreground/60"
        >
          Feedback
        </label>
        <textarea
          id={compact ? "wa-feedback-msg-compact" : "wa-feedback-msg"}
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (error) setError("");
          }}
          placeholder="Tell us about your piece, service, or visit..."
          className="w-full resize-none rounded-xl border border-foreground/15 bg-background px-4 py-3 text-sm text-foreground placeholder:text-foreground/40 focus:border-[#c9a962] focus:outline-none"
        />
        {error ? (
          <p className="mt-1.5 text-xs text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      {/* Submit */}
      <button
        type="submit"
        className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-foreground px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-background transition-all hover:opacity-90"
      >
        <WhatsAppIcon className="size-4" />
        <span>Send Feedback via WhatsApp</span>
      </button>
    </form>
  );
}
