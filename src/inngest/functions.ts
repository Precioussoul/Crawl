import {inngest} from "./client"
import {openai, createAgent} from "@inngest/agent-kit"
import {Sandbox} from "@e2b/code-interpreter"
import {getSandbox} from "./utils"

export const helloWorld = inngest.createFunction({id: "hello-world"}, {event: "test/hello.world"}, async ({event, step}) => {
  const sandboxId = await step.run("get-sandbox-id", async () => {
    const sandbox = await Sandbox.create("vibe-ai-nextjs-dev")
    return sandbox.sandboxId
  })

  const codeAgent = createAgent({
    name: "Code Agent",
    system: "You are an expert nextjs developer.  You write readable, maintainable, and performant code. you write simple Next.js & React snippets.",
    model: openai({model: "gpt-4o-mini"}),
  })
  const {output} = await codeAgent.run(`write the following snippet: ${event.data.value}`)
  console.log(output)

  const sandboxUrl = await step.run("get-sandbox-url", async () => {
    const sandbox = await getSandbox(sandboxId)
    const host = sandbox.getHost(3000)
    return `https://${host}`
  })
  return {message: `Hello ${event.data.value}!`, output, sandboxUrl}
})
