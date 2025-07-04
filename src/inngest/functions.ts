import {inngest} from "./client"
import {openai, createAgent, createTool, createNetwork} from "@inngest/agent-kit"
import {Sandbox} from "@e2b/code-interpreter"
import {getSandbox, lastAssistantTextMessageContext} from "./utils"
import z from "zod"
import {PROMPT} from "@/prompt"

export const helloWorld = inngest.createFunction({id: "hello-world"}, {event: "test/hello.world"}, async ({event, step}) => {
  const sandboxId = await step.run("get-sandbox-id", async () => {
    const sandbox = await Sandbox.create("vibe-ai-nextjs-dev")
    return sandbox.sandboxId
  })

  const codeAgent = createAgent({
    name: "code-agent",
    description: "An expert coding agent",
    system: PROMPT,
    model: openai({model: "gpt-4.1", defaultParameters: {temperature: 0.1}}),
    tools: [
      createTool({
        name: "terminal",
        description: "use the terminal to run commands",
        parameters: z.object({
          command: z.string(),
        }),
        handler: async ({command}, {step}) => {
          return await step?.run("terminal", async () => {
            const buffer = {stdout: "", stderr: ""}

            try {
              const sandbox = await getSandbox(sandboxId)
              const result = await sandbox.commands.run(command, {
                onStdout: (data) => {
                  buffer.stdout += data
                },
                onStderr: (data) => {
                  buffer.stderr += data
                },
              })

              return result.stdout
            } catch (error) {
              console.error(`Command failed: ${error} \nstdout: ${buffer.stdout} \nstderr: ${buffer.stderr}`)
              return `Command failed: ${error} \nstdout: ${buffer.stdout} \nstderr: ${buffer.stderr}`
            }
          })
        },
      }),
      createTool({
        name: "createOrUpdateFiles",
        description: "Create or update files in the sandbox",
        parameters: z.object({
          files: z.array(
            z.object({
              path: z.string(),
              content: z.string(),
            })
          ),
        }),
        handler: async ({files}, {step, network}) => {
          const newfiles = await step?.run("createOrUpdateFiles", async () => {
            try {
              const updatedFiles = network.state.data.files || {}
              const sandbox = await getSandbox(sandboxId)

              for (const file of files) {
                await sandbox.files.write(file.path, file.content)
                updatedFiles[file.path] = file.content
              }
              return updatedFiles
            } catch (error) {
              console.error(`Failed to create or update files: ${error}`)
              return `Failed to create or update files: ${error}`
            }
          })

          if (typeof newfiles === "object") {
            network.state.data.files = newfiles
          }
        },
      }),

      createTool({
        name: "readFiles",
        description: "Read files from the sandbox",
        parameters: z.object({
          files: z.array(z.string()),
        }),
        handler: async ({files}, {step}) => {
          return await step?.run("readFiles", async () => {
            try {
              const sandbox = await getSandbox(sandboxId)
              const contents = []
              for (const file of files) {
                const fileContent = await sandbox.files.read(file)
                contents.push({path: file, content: fileContent})
              }
              return JSON.stringify(contents)
            } catch (error) {
              console.error(`Failed to read files: ${error}`)
              return `Failed to read files: ${error}`
            }
          })
        },
      }),
    ],
    lifecycle: {
      onResponse: async ({result, network}) => {
        console.log({what_is_result: result})
        const lastAssistantMsgText = lastAssistantTextMessageContext(result)
        if (lastAssistantMsgText && network) {
          if (lastAssistantMsgText.includes("<task_summary>")) {
            network.state.data.summary = lastAssistantMsgText
          }
        }

        return result
      },
    },
  })

  const network = createNetwork({
    name: "coding-agent-network",
    agents: [codeAgent],
    defaultModel: openai({model: "gpt-4.1", defaultParameters: {temperature: 0.1}}),
    maxIter: 15,
    router: async ({network}) => {
      const summary = network.state.data.summary
      if (summary) {
        return
      }
      return codeAgent
    },
  })

  const result = await network.run(event.data.value)
  console.log(result)

  const sandboxUrl = await step.run("get-sandbox-url", async () => {
    const sandbox = await getSandbox(sandboxId)
    const host = sandbox.getHost(3000)
    return `https://${host}`
  })
  return {url: sandboxUrl, title: "Fragment", files: network.state.data.files, summary: network.state.data.summary}
})
