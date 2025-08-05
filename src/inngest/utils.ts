import {Sandbox} from "@e2b/code-interpreter"
import {AgentResult, StateData, TextMessage, Message} from "@inngest/agent-kit"

export async function getSandbox(sandboxId: string) {
  const sandbox = await Sandbox.connect(sandboxId)
  return sandbox
}

export function lastAssistantTextMessageContext(result: AgentResult) {
  const lastAssistantMessageIndex = result.output.findLastIndex((message) => message.role === "assistant")

  const message = result.output[lastAssistantMessageIndex] as TextMessage | undefined

  return message?.content ? (typeof message.content === "string" ? message.content : message.content.map((content) => content.text).join("")) : undefined
}

export const parseAgentOutput = (value: Message[], type: "frament" | "response" = "response") => {
  const output = value[0]
  if (output.type !== "text") {
    return type === "frament" ? "Fragment" : "Here's what I built for you."
  }
  if (Array.isArray(output.content)) {
    return output.content.map((c) => c.text).join(" ")
  }
  return output.content
}

export const SANDBOX_TIMEOUT = 60_000 * 10 * 3
