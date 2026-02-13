import type { LamaticConfig } from "./types";

export const config: LamaticConfig = {
  type: "atomic",
  flows: {
    explore: {
      name: "Explore Mode",
      workflowId: process.env.EXPLORE_MODE_LAMATIC_WORKFLOWID,
      description:
        "Takes query and explore best possible paths to answer it, before answering it",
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
    endpoint: process.env.EXPLORE_MODE_LAMATIC_API_URL,
    projectId: process.env.EXPLORE_MODE_LAMATIC_PROJECT_ID,
    apiKey: process.env.EXPLORE_MODE_LAMATIC_API_KEY,
  },
};
