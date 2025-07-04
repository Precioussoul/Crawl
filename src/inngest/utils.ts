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
