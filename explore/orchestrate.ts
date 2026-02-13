"use server";

import { lamaticClient } from "./client";
import { config } from "./config";
import type { ChatMessage, OrchestratorResult } from "./types";

interface ExploreResponse extends Omit<OrchestratorResult, "mode"> {
  answer: string;
  mode: "think" | "generate" | "breach";
}

export async function executeExploreMode(
  chatMessage: string,
  chatHistory: ChatMessage[]
): Promise<ExploreResponse> {
  try {
    const inputs = {
      chatMessage,
      chatHistory,
    };

    const resData = await lamaticClient.executeFlow(
      config.flows?.explore?.workflowId ?? "",
      inputs
    );

    let answer: string | undefined;
    let mode: "think" | "generate" | "breach" | undefined;

    // Type assertion for result since Lamatic SDK types may not match exactly
    const result = resData?.result as
      | { answer?: string; mode?: string }
      | undefined;

    // Check if response has result property
    if (result) {
      answer = result.answer;
      mode = result.mode as "think" | "generate" | "breach" | undefined;
    }
    // Check if response is the answer/mode object itself
    else if (typeof resData === "object" && resData && "answer" in resData) {
      const typedRes = resData as { answer?: string; result?: { mode?: string } };
      answer = typedRes.answer;
      mode = typedRes.result?.mode as "think" | "generate" | "breach" | undefined;
    }

    if (!answer || !mode) {
      throw new Error(
        `Missing answer or mode in response. Got answer: ${answer}, mode: ${mode}`
      );
    }

    return {
      success: true,
      answer,
      mode: mode,
    };
  } catch (error) {
    console.error("[Explore Mode] Error executing explore mode:", error);

    let errorMessage = "Unknown error occurred";
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return {
      success: false,
      answer: "",
      mode: "generate",
      error: errorMessage,
    };
  }
}
