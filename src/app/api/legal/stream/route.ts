import { NextRequest, NextResponse } from "next/server";
import { executeLegalMode } from "@/lib/orchestrate";
import type { ChatMessage } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { chatMessage, chatHistory } = body as {
      chatMessage: string;
      chatHistory: ChatMessage[];
    };

    if (!chatMessage) {
      return NextResponse.json(
        { error: "chatMessage is required" },
        { status: 400 }
      );
    }

    const result = await executeLegalMode(chatMessage, chatHistory || []);

    if (!result.success) {
      // Return error as SSE stream so client handles it gracefully
      const errorStream = new ReadableStream({
        start(controller) {
          const encoder = new TextEncoder();
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "error", message: result.error })}\n\n`
            )
          );
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "complete", isFinished: true })}\n\n`
            )
          );
          controller.close();
        },
      });

      return new Response(errorStream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    }

    const { answer, mode } = result;

    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        const send = (data: Record<string, unknown>) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
          );
        };

        try {
          if (mode === "breach") {
            send({ type: "breach", message: "Request breaches guardrails" });
          } else if (mode === "think") {
            send({ type: "thinking", answer });
            // Small delay before final
            await new Promise((r) => setTimeout(r, 100));
            send({ type: "think_final", answer });
          } else {
            // "generate" mode (default)
            send({ type: "thinking", answer: "Analyzing your legal question..." });

            // Stream the answer in small chunks for a streaming effect
            const chunkSize = 8;
            for (let i = 0; i < answer.length; i += chunkSize) {
              const chunk = answer.slice(i, i + chunkSize);
              send({ type: "content", content: chunk });
              // Small delay for streaming effect
              await new Promise((r) => setTimeout(r, 15));
            }

            // Send the final complete answer
            send({ type: "generate_final", answer });
          }

          // Always send complete signal
          send({ type: "complete", isFinished: true });
        } catch (err) {
          console.error("[Stream] Error during streaming:", err);
          send({
            type: "error",
            message: err instanceof Error ? err.message : "Stream error",
          });
          send({ type: "complete", isFinished: true });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("[API] Error in legal stream:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
