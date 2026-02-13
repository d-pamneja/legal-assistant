"use client";

import { MarkdownContent } from "@/components/markdown-content";

interface StreamingContentProps {
  content: string;
  isStreaming?: boolean;
}

export function StreamingContent({
  content,
  isStreaming = true,
}: StreamingContentProps) {
  return (
    <div className="mb-8">
      <div className="prose prose-lg max-w-none dark:prose-invert">
        <MarkdownContent content={content} />
        {/* Streaming cursor indicator */}
        {isStreaming && (
          <span className="inline-block w-2 h-5 bg-primary ml-1 animate-pulse rounded-sm" />
        )}
      </div>
    </div>
  );
}
