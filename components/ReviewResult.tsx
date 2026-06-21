"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

type ReviewSection = {
  title: string;
  content: string;
};

const SECTION_ACCENTS: Record<string, string> = {
  "Executive Summary": "border-l-orange-500 bg-orange-500/[0.06]",
  "Key Concerns": "border-l-red-400 bg-red-500/[0.06]",
  "Missing Information": "border-l-amber-400 bg-amber-500/[0.06]",
  "Recommended Improvements": "border-l-sky-400 bg-sky-500/[0.06]",
  "Action Checklist": "border-l-emerald-400 bg-emerald-500/[0.06]",
  "Draft Response": "border-l-violet-400 bg-violet-500/[0.06]",
};

const markdownComponents: Components = {
  p: ({ children }) => (
    <p className="mb-3 last:mb-0 leading-7 text-zinc-300">{children}</p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-zinc-100">{children}</strong>
  ),
  ul: ({ children }) => (
    <ul className="mb-3 list-none space-y-2 last:mb-0">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-3 list-decimal space-y-2 pl-5 last:mb-0 marker:text-orange-400">
      {children}
    </ol>
  ),
  li: ({ children, className }) => {
    const isTask = className?.includes("task-list-item");

    if (isTask) {
      return <li className="flex items-start gap-2.5 text-zinc-300">{children}</li>;
    }

    return (
      <li className="relative pl-5 leading-7 text-zinc-300 before:absolute before:left-0 before:top-[0.65rem] before:h-1.5 before:w-1.5 before:rounded-full before:bg-orange-400/80">
        {children}
      </li>
    );
  },
  input: ({ checked }) => (
    <span
      aria-hidden
      className={`mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
        checked
          ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-300"
          : "border-zinc-600 bg-zinc-800"
      }`}
    >
      {checked ? "✓" : ""}
    </span>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      className="text-orange-400 underline underline-offset-2 hover:text-orange-300"
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ),
};

function parseSections(markdown: string): ReviewSection[] {
  const trimmed = markdown.trim();

  if (!trimmed.startsWith("#")) {
    return [{ title: "Review", content: trimmed }];
  }

  return trimmed
    .split(/\n(?=# )/)
    .map((block) => {
      const lines = block.split("\n");
      const title = lines[0].replace(/^#\s*/, "").trim();
      const content = lines.slice(1).join("\n").trim();
      return { title, content };
    })
    .filter((section) => section.title.length > 0);
}

function SectionCard({ title, content }: ReviewSection) {
  const accent = SECTION_ACCENTS[title] ?? "border-l-zinc-600 bg-zinc-800/40";
  const isDraft = title === "Draft Response";

  return (
    <article
      className={`overflow-hidden rounded-xl border border-zinc-800 border-l-4 ${accent}`}
    >
      <header className="border-b border-zinc-800/80 px-5 py-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-100">
          {title}
        </h3>
      </header>

      <div className={`px-5 py-4 text-sm ${isDraft ? "bg-zinc-950/40" : ""}`}>
        {content ? (
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {content}
          </ReactMarkdown>
        ) : (
          <p className="text-zinc-500 italic">No content for this section.</p>
        )}
      </div>
    </article>
  );
}

type ReviewResultProps = {
  content: string;
};

export default function ReviewResult({ content }: ReviewResultProps) {
  const sections = parseSections(content);

  return (
    <div className="space-y-4">
      {sections.map((section) => (
        <SectionCard key={section.title} title={section.title} content={section.content} />
      ))}
    </div>
  );
}
