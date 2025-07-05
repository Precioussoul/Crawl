import {inngest} from "./client"
import {createNetwork, createTool, createAgent, openai, type Tool} from "@inngest/agent-kit"
import {Sandbox} from "@e2b/code-interpreter"
import {getSandbox, lastAssistantTextMessageContext} from "./utils"
import z from "zod"
import {PROMPT} from "@/prompt"
import {prisma} from "@/lib/db"

interface AgentState {
  summary: string
  files: {[path: string]: string}
}

export const codeAgentFunction = inngest.createFunction({id: "code-agent"}, {event: "code-agent/run"}, async ({event, step}) => {
  const sandboxId = await step.run("get-sandbox-id", async () => {
    const sandbox = await Sandbox.create("vibe-ai-nextjs-dev")
    return sandbox.sandboxId
  })
  const sandboxStatus = await step.run("get-sandbox-status", async () => {
    const sandbox = await Sandbox.connect(sandboxId)
    return sandbox.isRunning()
  })

  console.log({sandboxStatus})

  const agent = createAgent<AgentState>({
    name: "Coding Agent",
    description: "An expert coding agent",
    system: PROMPT,
    model: openai({
      model: "gpt-4.1",
      defaultParameters: {
        temperature: 0.1,
      },
    }),
    tools: [
      // terminal use
      createTool({
        name: "terminal",
        description: "Use the terminal to run commands",
        parameters: z.object({
          command: z.string(),
        }),
        handler: async ({command}, {network}) => {
          console.log("terminal < ", command)
          const buffers = {stdout: "", stderr: ""}

          try {
            const sandbox = await getSandbox(sandboxId)
            const result = await sandbox.commands.run(command, {
              onStdout: (data: string) => {
                // console.log("terminal stdout >", data);
                buffers.stdout += data
              },
              onStderr: (data: string) => {
                // console.log("terminal stderr >", data);
                buffers.stderr += data
              },
            })
            console.log("terminal result >", result.stdout)
            return result.stdout
          } catch (e) {
            console.error(`Command failed: ${e} \nstdout: ${buffers.stdout}\nstderr: ${buffers.stderr}`)
            return `Command failed: ${e} \nstdout: ${buffers.stdout}\nstderr: ${buffers.stderr}`
          }
        },
      }),
      // create or update file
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
        handler: async ({files}, {network}: Tool.Options<AgentState>) => {
          console.log(
            "createOrUpdateFiles <",
            files.map((f) => f.path)
          )
          try {
            const updatedFiles = network?.state.data.files || {}
            const sandbox = await getSandbox(sandboxId)
            for (const file of files) {
              await sandbox.files.write(file.path, file.content)
              updatedFiles[file.path] = file.content
            }

            if (network) {
              network.state.data.files = updatedFiles
            }
            console.log(`Files created or updated: ${files.map((f) => f.path).join(", ")}`)
            return updatedFiles
          } catch (e) {
            console.error("error", e)
            return "Error: " + e
          }
        },
      }),
      // read files
      createTool({
        name: "readFiles",
        description: "Read files from the sandbox",
        parameters: z.object({
          files: z.array(z.string()),
        }),
        handler: async ({files}, {network}) => {
          console.log("readFiles <", files)
          try {
            const sandbox = await getSandbox(sandboxId)
            const contents = []
            for (const file of files) {
              const content = await sandbox.files.read(file)
              contents.push({path: file, content})
            }
            return JSON.stringify(contents)
          } catch (e) {
            console.error("error", e)
            return "Error: " + e
          }
        },
      }),
    ],
    lifecycle: {
      onResponse: async ({result, network}) => {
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
    agents: [agent],
    maxIter: 15,
    defaultRouter: ({network, callCount}) => {
      console.log(` --- Iteration #${callCount} ---`)
      const summary = network?.state.data.summary

      if (summary) {
        return
      }

      return agent
    },
  })

  const result = await network.run(event.data.value)
  console.log(result)

  const isError = !result.state.data.summary || Object.keys(result.state.data.files || {}).length === 0

  const sandboxUrl = await step.run("get-sandbox-url", async () => {
    const sandbox = await getSandbox(sandboxId)
    const host = sandbox.getHost(3000)
    return `https://${host}`
  })

  await step.run("save-result", async () => {
    try {
      if (isError) {
        return await prisma.message.create({
          data: {
            projectId: event.data.projectId,
            content: "Something went wrong. Please try again.",
            role: "ASSISTANT",
            type: "ERROR",
          },
        })
      }

      return await prisma.message.create({
        data: {
          projectId: event.data.projectId,
          content: result.state.data.summary,
          role: "ASSISTANT",
          type: "RESULT",
          fragment: {
            create: {
              sandboxUrl,
              title: "Sandbox",
              files: result.state.data.files,
            },
          },
        },
      })
    } catch (error) {
      console.error("error", error)
    }
  })

  return {url: sandboxUrl, summary: result.state.data.summary, files: result.state.data.files}
})
