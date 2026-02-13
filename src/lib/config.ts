import type { LamaticConfig } from "./types";

export const config: LamaticConfig = {
  type: "atomic",
  flows: {
    legal: {
      name: "Legal Assistant",
      workflowId: process.env.LEGAL_LAMATIC_WORKFLOWID,
      description:
        "Legal assistant that answers questions about law and regulations",
      mode: "sync",
      expectedOutput: ["answer"],
      inputSchema: {
        chatMessage: "string",
        chatHistory: "array",
      },
      outputSchema: {
        answer: "string",
        mode: "string",
      },
    },
  },
  api: {
    endpoint: process.env.LEGAL_LAMATIC_API_URL,
    projectId: process.env.LEGAL_LAMATIC_PROJECT_ID,
    apiKey: process.env.LEGAL_LAMATIC_API_KEY,
  },
};
