"use client";

import type React from "react";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, ArrowUp, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ChatMessage, PermanentMessage, ThinkingMessage } from "./types";
import { StreamingContent } from "./streaming-content";

const suggestions = [
  "What is bodhicitta?",
  "I want to know about the concept of karma",
  "What is the Buddhist perspective on generosity?",
];

function AnimatedMarkdown({
  content,
  mode,
  shouldStream = false,
  onStreamComplete,
}: {
  content: string;
  mode?: "think" | "generate";
  shouldStream?: boolean;
  onStreamComplete?: () => void;
}) {
  const [displayedContent, setDisplayedContent] = useState("");
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (mode === "think" && shouldStream) {
      let index = 0;
      setDisplayedContent("");
      setIsComplete(false);

      const interval = setInterval(() => {
        if (index < content.length) {
          setDisplayedContent(content.substring(0, index + 1));
          index++;
        } else {
          setDisplayedContent(content);
          setIsComplete(true);
          clearInterval(interval);
          if (onStreamComplete) onStreamComplete();
        }
      }, 10);

      return () => clearInterval(interval);
    } else {
      setDisplayedContent(content);
      setIsComplete(true);
    }
  }, [content, mode, shouldStream, onStreamComplete]);

  if (mode === "think") {
    return (
      <div
        className="text-primary transition-opacity duration-300"
        style={{ opacity: isComplete ? 1 : 0.8 }}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            p: ({ children }) => (
              <p className="mb-2 leading-relaxed">{children}</p>
            ),
            strong: ({ children }) => (
              <strong className="font-semibold">{children}</strong>
            ),
            em: ({ children }) => <em className="italic">{children}</em>,
          }}
        >
          {displayedContent}
        </ReactMarkdown>
      </div>
    );
  }

  return (
    <div className="prose prose-lg max-w-none dark:prose-invert">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-3xl font-bold text-foreground mb-6 mt-8 first:mt-0 leading-tight">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-2xl font-semibold text-foreground mb-4 mt-8 leading-tight">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-xl font-medium text-foreground mb-3 mt-6 leading-snug">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-lg font-medium text-foreground mb-2 mt-4 leading-snug">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="text-foreground mb-4 leading-relaxed text-base">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc list-outside ml-6 space-y-2 mb-6 text-foreground">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-outside ml-6 space-y-2 mb-6 text-foreground">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="text-foreground leading-relaxed pl-2">{children}</li>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-foreground">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="italic text-foreground">{children}</em>
          ),
          code: ({ children, className }) => {
            const isInline = !className;
            return isInline ? (
              <code className="bg-muted px-2 py-1 rounded text-sm font-mono text-foreground border border-border">
                {children}
              </code>
            ) : (
              <code className={className}>{children}</code>
            );
          },
          pre: ({ children }) => (
            <pre className="bg-muted p-4 rounded-lg overflow-x-auto mb-6 border border-border">
              {children}
            </pre>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-primary/50 pl-6 py-2 italic text-muted-foreground mb-6 bg-muted/30 rounded-r">
              {children}
            </blockquote>
          ),
          a: ({ children, href }) => (
            <a
              href={href}
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),
          hr: () => <hr className="my-8 border-border" />,
          table: ({ children }) => (
            <div className="overflow-x-auto mb-6">
              <table className="min-w-full divide-y divide-border border border-border rounded-lg">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-muted">{children}</thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-border bg-background">
              {children}
            </tbody>
          ),
          tr: ({ children }) => <tr>{children}</tr>,
          th: ({ children }) => (
            <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-3 text-sm text-foreground">{children}</td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export function ExplorePage() {
  const [permanentHistory, setPermanentHistory] = useState<PermanentMessage[]>(
    []
  );
  const [thinkingState, setThinkingState] = useState<ThinkingMessage[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [thinkingStatus, setThinkingStatus] = useState("");
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const questionRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector(
        "[data-radix-scroll-area-viewport]"
      );
      if (viewport) {
        setTimeout(() => {
          viewport.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
        }, 100);
      }
    }
  };

  const scrollToQuestion = () => {
    if (questionRef.current) {
      questionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleStreamComplete = (index: number) => {
    setThinkingState((prev) =>
      prev.map((msg, i) =>
        i === index ? { ...msg, streamCompleted: true } : msg
      )
    );
    inputRef.current?.focus();
  };

  useEffect(() => {
    if (thinkingState.length > 0 || isLoading || isStreaming) scrollToBottom();
  }, [thinkingState, isLoading, isStreaming, streamingContent]);

  const handleSubmit = async (query: string) => {
    const normalizedQuery = query.trim();
    if (!normalizedQuery || isLoading) return;

    const isFirstMessage = thinkingState.length === 0;
    const activeQuestion = isFirstMessage
      ? normalizedQuery
      : currentQuestion || normalizedQuery;

    setInput("");
    setIsLoading(true);

    if (isFirstMessage) setCurrentQuestion(normalizedQuery);

    const userMessage: ThinkingMessage = {
      role: "user",
      content: normalizedQuery,
      streamCompleted: true,
    };
    setThinkingState((prev) => [...prev, userMessage]);

    const baseHistory: ChatMessage[] = permanentHistory.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));
    const pathHistory: ChatMessage[] = thinkingState.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));
    const fullHistory: ChatMessage[] = [...baseHistory, ...pathHistory];

    try {
      // Use streaming for ALL requests
      setIsStreaming(true);
      setStreamingContent("");
      setThinkingStatus("");

      const response = await fetch("/api/explore/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatMessage: normalizedQuery,
          chatHistory: fullHistory,
        }),
      });

      if (!response.ok) {
        throw new Error(`Stream request failed: ${response.status}`);
      }

      if (!response.body) {
        throw new Error("No response body");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";
      let accumulatedContent = "";
      let isGeneratePath = false;
      let stateMode = "";
      let stateAnswer = "";
      let lastThinkContent = ""; // Track last think content to avoid duplicates
      let hasReceivedFinal = false; // Prevent duplicate generate_final handling

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const jsonStr = line.slice(6);
              const chunk = JSON.parse(jsonStr);

              // Handle thinking status from codeNode_309 (indicates generate path)
              if (chunk.type === "thinking" && chunk.answer) {
                isGeneratePath = true;
                // Clear previous thinking steps but keep the user question
                setThinkingState((prev) => {
                  // Keep only the first user message (the question)
                  const firstUserMsg = prev.find((m, i) => m.role === "user" && i === 0);
                  return firstUserMsg ? [firstUserMsg] : [];
                });
                setThinkingStatus(chunk.answer);
              }

              // Handle think_final from codeNode_715 (think mode final response)
              if (chunk.type === "think_final" && chunk.answer) {
                // Deduplicate content - Lamatic sometimes returns duplicated text
                let cleanAnswer = chunk.answer;
                const halfLen = Math.floor(cleanAnswer.length / 2);
                if (halfLen > 20) {
                  const firstHalf = cleanAnswer.substring(0, halfLen);
                  const secondHalf = cleanAnswer.substring(halfLen);
                  // Check if the content is duplicated (second half starts similarly to first half)
                  if (secondHalf.trim().startsWith(firstHalf.trim().substring(0, 30))) {
                    cleanAnswer = firstHalf.trim();
                  }
                }
                
                // Add the final answer as assistant message directly
                const assistantMessage: ThinkingMessage = {
                  role: "assistant",
                  content: cleanAnswer,
                  streamCompleted: false,
                };
                setThinkingState((prev) => [...prev, assistantMessage]);
                setStreamingContent("");
                setThinkingStatus("");
                setIsStreaming(false);
              }

              // ========================================
              // STREAMING: VISUAL ONLY - NEVER PERSISTS
              // The only authority for generate mode commit is generate_final
              // ========================================
              if (chunk.type === "content" && chunk.content) {
                // On first content chunk, add user question to history and prepare UI
                if (accumulatedContent === "") {
                  setThinkingStatus("");
                  // Add user question to permanent history (ONCE, on first content)
                  setPermanentHistory((prev) => [
                    ...prev,
                    { role: "user", content: activeQuestion },
                  ]);
                  setThinkingState([]);
                  setCurrentQuestion("");
                }
                // Accumulate incremental tokens - this is EPHEMERAL/VISUAL ONLY
                // Will be cleared when generate_final arrives
                accumulatedContent += chunk.content;
                setStreamingContent(accumulatedContent);
              }

              // Handle breach from codeNode_335
              if (chunk.type === "breach") {
                console.error("Request Cannot Be Processed:", chunk.message);
                
                // Show a smooth toast notification
                toast.error(`Your query: "${normalizedQuery}" is breaching guardrails.`, {
                  description: "Please try again with a relevant topic.",
                  duration: 4000,
                });

                // Smoothly revert state
                setThinkingState((prev) => {
                  const updated = [...prev];
                  // Remove the user's last message to Encourage retry
                  for (let i = updated.length - 1; i >= 0; i--) {
                    if (updated[i].role === "user") {
                      updated.splice(i, 1);
                      break;
                    }
                  }
                  return updated;
                });
                
                // Keep the input populated so they can edit it
                if (isFirstMessage) setCurrentQuestion("");
                setInput(normalizedQuery); 
                
                // Focus back on input
                setTimeout(() => {
                   inputRef.current?.focus();
                }, 100);

                setStreamingContent("");
                setThinkingStatus("");
                setIsStreaming(false);
              }

              // ========================================
              // GENERATE_FINAL: THE SINGLE AUTHORITY FOR COMMIT
              // This is the ONLY place that writes assistant messages for generate mode
              // ========================================
              if (chunk.type === "generate_final" && chunk.answer && !hasReceivedFinal) {
                hasReceivedFinal = true; // Hard guard - prevent any duplicate handling
                setTimeout(scrollToQuestion, 100);
                
                
                // COMMIT: Write the final answer to permanent history
                // Use accumulatedContent (verified correct) instead of chunk.answer
                const rawFinalAnswer = accumulatedContent || chunk.answer || "";
                const finalAnswer = rawFinalAnswer.trim(); // Trim for deduplication

                console.log("[Frontend] Committing final answer. Length:", finalAnswer.length);

                if (finalAnswer) {
                  setPermanentHistory((prev) => {
                    // STRICT FUZZY DEDUPLICATION
                    if (prev.length > 0) {
                      const lastMsg = prev[prev.length - 1];
                      if (lastMsg.role === "assistant") {
                         const lastContent = lastMsg.content.trim();
                         // Check for exact match or if one contains the other (handling verified loops)
                         if (lastContent === finalAnswer || lastContent.includes(finalAnswer) || finalAnswer.includes(lastContent)) {
                            console.log("[Frontend] Duplicate answer detected (fuzzy match) - skipping commit");
                            return prev;
                         }
                      }
                    }
                    return [
                      ...prev,
                      { role: "assistant", content: finalAnswer },
                    ];
                  });
                }
                
                // CLEANUP: Clear all temporary/streaming state
                setStreamingContent("");
                setThinkingStatus("");
                setIsStreaming(false);
                setThinkingState([]);
                setCurrentQuestion("");
              }

              // ========================================
              // COMPLETE: CLEANUP ONLY - NO COMMITS
              // If we reach here without generate_final, something went wrong
              // ========================================
              if (chunk.type === "complete" && chunk.isFinished) {
                // Only cleanup - generate_final or think_final handles the commit
                setStreamingContent("");
                setThinkingStatus("");
                setIsStreaming(false);
              }
            } catch (e) {
              console.error("Failed to parse chunk:", e);
            }
          }
        }
      }

      // If stream ended without proper cleanup, handle it
      if (accumulatedContent && isGeneratePath) {
        setTimeout(scrollToQuestion, 100);
        setPermanentHistory((prev) => [
          ...prev,
          { role: "assistant", content: accumulatedContent },
        ]);
        setThinkingState([]);
        setCurrentQuestion("");
      }
    } catch (error) {
      console.error("Error in handleSubmit:", error);
      setThinkingState((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, I encountered an error while processing your request. Please try again.",
          streamCompleted: true,
        },
      ]);
    } finally {
      setStreamingContent("");
      setThinkingStatus("");
      setIsStreaming(false);
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (s: string) => handleSubmit(s);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmit(input);
  };

  const showInitialInterface =
    permanentHistory.length === 0 && thinkingState.length === 0 && !isLoading;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Initial UI */}
      {showInitialInterface && (
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="max-w-4xl w-full">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="mb-12">
                <h1 className="text-5xl font-normal mb-4 text-balance">
                  Meet 84000 Explore Mode
                </h1>
                <p className="text-xl text-muted-foreground">
                  Explore your questions in detailed paths for better responses
                </p>
              </div>
              <div className="w-full max-w-2xl mb-8">
                <form onSubmit={handleFormSubmit} className="relative">
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setInput(e.target.value)
                    }
                    placeholder="Ask anything"
                    className="w-full h-14 pl-6 pr-14 text-lg bg-card border-input rounded-full shadow-sm"
                    disabled={isLoading}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="absolute right-2 top-2 h-10 w-10 rounded-full"
                    disabled={!input.trim() || isLoading}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                </form>
              </div>
              <div className="space-y-3 w-full max-w-2xl">
                {suggestions.map((s, i) => (
                  <Button
                    key={i}
                    variant="ghost"
                    className="w-full justify-start h-auto p-4 text-left text-muted-foreground hover:text-white rounded-lg"
                    onClick={() => handleSuggestionClick(s)}
                    disabled={isLoading}
                  >
                    <span className="mr-3">↗</span>
                    {s}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chat UI */}
      {(permanentHistory.length > 0 ||
        thinkingState.length > 0 ||
        isLoading) && (
        <div className="flex-1 flex flex-col">
          <div className="flex-1 overflow-hidden">
            <ScrollArea ref={scrollAreaRef} className="h-full">
              <div className="max-w-4xl mx-auto px-6 py-6 space-y-6">
                {permanentHistory.map((m, i) => (
                  <div key={`perm-${i}`}>
                    {m.role === "user" && (
                      <div className="border-b border-border pb-6 mb-6">
                        <h2 className="text-3xl font-normal text-foreground">
                          {m.content}
                        </h2>
                      </div>
                    )}
                    {m.role === "assistant" && (
                      <div className="mb-8">
                        <AnimatedMarkdown content={m.content} mode="generate" />
                      </div>
                    )}
                  </div>
                ))}
                {thinkingState.map((m, i) => (
                  <div key={`thinking-${i}`}>
                    {m.role === "user" && i === 0 && (
                      <div
                        ref={questionRef}
                        className="border-b border-border pb-6 mb-6"
                      >
                        <h2 className="text-3xl font-normal text-foreground">
                          {m.content}
                        </h2>
                      </div>
                    )}
                    {m.role === "user" && i > 0 && (
                      <div className="border-l-4 border-secondary pl-6 bg-secondary/10 rounded-r-lg p-6 mb-4">
                        <h3 className="text-xl font-normal text-foreground">
                          {m.content}
                        </h3>
                      </div>
                    )}
                    {m.role === "assistant" && (
                      <div className="border-l-4 border-primary pl-6 bg-primary/5 rounded-r-lg p-6 mb-4">
                        <AnimatedMarkdown
                          content={m.content}
                          mode="think"
                          shouldStream={!m.streamCompleted}
                          onStreamComplete={() => handleStreamComplete(i)}
                        />
                      </div>
                    )}
                  </div>
                ))}
                {isLoading && !isStreaming && !thinkingStatus && (
                  <div className="border-l-4 border-primary pl-6 bg-primary/5 rounded-r-lg p-6 mb-4">
                    <div className="flex items-center gap-3 text-primary">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span className="text-base font-medium">Thinking...</span>
                    </div>
                  </div>
                )}
                {/* Thinking status from codeNode_309 - shows while agent is understanding the question */}
                {thinkingStatus && (
                  <div className="border-l-4 border-primary pl-6 bg-primary/5 rounded-r-lg p-6 mb-4">
                    <div className="flex items-start gap-3">
                      <Loader2 className="h-5 w-5 animate-spin text-primary flex-shrink-0 mt-0.5" />
                      <div className="text-primary">
                        <AnimatedMarkdown
                          content={thinkingStatus}
                          mode="think"
                          shouldStream={true}
                        />
                      </div>
                    </div>
                  </div>
                )}
                {isStreaming && streamingContent && (
                  <StreamingContent content={streamingContent} isStreaming={true} />
                )}
                {isStreaming && !streamingContent && !thinkingStatus && (
                  <div className="border-l-4 border-primary pl-6 bg-primary/5 rounded-r-lg p-6 mb-4">
                    <div className="flex items-center gap-3 text-primary">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span className="text-base font-medium">Thinking...</span>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Input footer */}
          <div className="flex-shrink-0 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/95 to-transparent pointer-events-none" />
            <div className="relative border-t border-border/50 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
              <div className="max-w-4xl mx-auto px-6 py-6 pb-8">
                <form
                  onSubmit={handleFormSubmit}
                  className="relative max-w-2xl mx-auto"
                >
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setInput(e.target.value)
                    }
                    placeholder="Ask anything"
                    className="w-full h-14 pl-6 pr-16 text-base bg-card/90 backdrop-blur-sm border-input/50 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                    disabled={isLoading || isStreaming}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="absolute right-2 top-2 h-10 w-10 rounded-full bg-primary hover:bg-primary/90 transition-colors"
                    disabled={!input.trim() || isLoading || isStreaming}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
