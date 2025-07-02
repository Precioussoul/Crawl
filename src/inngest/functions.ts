import {inngest} from "./client"
import {openai, createAgent} from "@inngest/agent-kit"

export const helloWorld = inngest.createFunction({id: "hello-world"}, {event: "test/hello.world"}, async ({event, step}) => {
  const summarizer = createAgent({
    name: "Summarizer",
    system: "You are an expert summarizer.  You summarize in 2 words.",
    model: openai({model: "gpt-4o-mini"}),
  })
  const summary = await summarizer.run(`Summarize the following text: ${event.data.value}`)
  console.log(summary)
  return {message: `Hello ${event.data.value}!`, summary}
})
