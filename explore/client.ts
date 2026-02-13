import { Lamatic } from "lamatic";
import { config } from "./config";

// Validate environment variables - but don't throw on missing,
// as this file may be imported during build time
const validateEnvVars = () => {
  const missing: string[] = [];

  if (!process.env.EXPLORE_MODE_LAMATIC_WORKFLOWID) {
    missing.push("EXPLORE_MODE_LAMATIC_WORKFLOWID");
  }
  if (!process.env.EXPLORE_MODE_LAMATIC_API_URL) {
    missing.push("EXPLORE_MODE_LAMATIC_API_URL");
  }
  if (!process.env.EXPLORE_MODE_LAMATIC_PROJECT_ID) {
    missing.push("EXPLORE_MODE_LAMATIC_PROJECT_ID");
  }
  if (!process.env.EXPLORE_MODE_LAMATIC_API_KEY) {
    missing.push("EXPLORE_MODE_LAMATIC_API_KEY");
  }

  if (missing.length > 0) {
    console.warn(
      `[Explore Mode] Missing environment variables: ${missing.join(", ")}. Please add them to your .env.local file.`
    );
  }

  return missing.length === 0;
};

// Only validate at runtime, not during build
if (typeof window === "undefined" && process.env.NODE_ENV !== "production") {
  validateEnvVars();
}

export const lamaticClient = new Lamatic({
  endpoint: config.api?.endpoint ?? "",
  projectId: config.api?.projectId ?? null,
  apiKey: config.api?.apiKey ?? null,
});
