"use client";

import { useState } from "react";
import ReviewResult from "@/components/ReviewResult";

export default function Home() {
  const [documentText, setDocumentText] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [source, setSource] = useState<"ai" | "fallback" | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const canSubmit = documentText.trim().length > 0 && !loading;

  async function handleReview() {
    if (!canSubmit) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setSource(null);
    setWarning(null);

    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentText }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Review failed. Please try again.");
      }

      setResult(data.result);
      setSource(data.source ?? null);
      setWarning(data.warning ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Review failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-full bg-zinc-950 text-zinc-100">
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-12">
        <header className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-widest text-orange-400">
            OpsReview AI
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Business Document Reviewer
          </h1>
          <p className="max-w-2xl text-zinc-400">
            Paste a contract, SOP, report, or memo. Get a structured review with risks,
            missing information, and a draft response.
          </p>
        </header>

        <section className="space-y-4">
          <label htmlFor="document-text" className="block text-sm font-medium text-zinc-300">
            Document text
          </label>
          <textarea
            id="document-text"
            value={documentText}
            onChange={(event) => setDocumentText(event.target.value)}
            placeholder="Paste your document here..."
            rows={14}
            className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm leading-6 text-zinc-100 placeholder:text-zinc-500 outline-none ring-orange-500/0 transition focus:border-orange-500/50 focus:ring-2 focus:ring-orange-500/20"
          />

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleReview}
              disabled={!canSubmit}
              className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400"
            >
              {loading ? "Reviewing..." : "Review Document"}
            </button>
            {loading && (
              <span className="text-sm text-zinc-400">Analyzing your document...</span>
            )}
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}
        </section>

        {result && (
          <section className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-semibold text-white">Review Result</h2>
              {source && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    source === "ai"
                      ? "bg-orange-500/15 text-orange-300"
                      : "bg-zinc-800 text-zinc-400"
                  }`}
                >
                  {source === "ai" ? "AI via OpenRouter" : "Fallback sample"}
                </span>
              )}
            </div>

            {warning && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                {warning}
              </div>
            )}

            <ReviewResult content={result} />
          </section>
        )}
      </main>
    </div>
  );
}
