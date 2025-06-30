import {Inngest} from "inngest"

export const inngest = new Inngest({
  id: "vibe-ai-development",
  name: "Vibe AI Development",
  // The API key is required to authenticate with Inngest.
  apiKey: process.env.INNGEST_API_KEY,
})
