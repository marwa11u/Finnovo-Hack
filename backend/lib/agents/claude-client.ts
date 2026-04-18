import OpenAI from "openai"

// Initialize Groq client for Llama 4 models (OpenAI-compatible)
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
})

export interface AgentMessage {
  role: "user" | "assistant"
  content: string
}

export interface StreamChunk {
  agentName: string
  role: string
  content: string
  toolOutput?: any
  isComplete: boolean
  finalVerdict?: "APPROVE" | "REJECT" | "REQUEST_MORE_INFO"
}

export async function streamAgentResponse(
  systemPrompt: string,
  messages: AgentMessage[],
  agentName: string,
  agentRole: string
): Promise<AsyncIterable<StreamChunk>> {
  const model = process.env.LLM_MODEL || "meta-llama/llama-4-scout-17b-16e-instruct"

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const groqStream = await groq.chat.completions.create({
          model: model,
          messages: [
            {
              role: "system",
              content: systemPrompt
            },
            ...messages
          ],
          stream: true,
          temperature: 0.7,
          max_tokens: 4096,
        })

        let content = ""
        let isComplete = false

        for await (const chunk of groqStream) {
          const delta = chunk.choices[0]?.delta?.content || ""
          if (delta) {
            content += delta
          }

          const streamChunk: StreamChunk = {
            agentName,
            role: agentRole,
            content,
            isComplete: false,
          }

          if (chunk.choices[0]?.finish_reason) {
            streamChunk.isComplete = true
          }

          controller.enqueue(encoder.encode(JSON.stringify(streamChunk)))
        }

        controller.close()
      } catch (error) {
        console.error("Groq API error:", error)
        const errorMessage = `[API Error] Unable to connect to AI service. Please check your API key and try again. Error: ${error}`
        const errorChunk: StreamChunk = {
          agentName,
          role: agentRole,
          content: errorMessage,
          isComplete: true,
        }
        controller.enqueue(encoder.encode(JSON.stringify(errorChunk)))
        controller.close()
      }
    }
  })

  async function* parseStream(): AsyncIterable<StreamChunk> {
    const reader = stream.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const text = decoder.decode(value)
      const chunk = JSON.parse(text)
      yield chunk
    }
  }

  return parseStream()
}

export async function getAgentResponse(
  systemPrompt: string,
  messages: AgentMessage[]
): Promise<string> {
  try {
    const model = process.env.LLM_MODEL || "meta-llama/llama-4-scout-17b-16e-instruct"

    const response = await groq.chat.completions.create({
      model: model,
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        ...messages
      ],
      temperature: 0.7,
      max_tokens: 4096,
    })

    return response.choices[0]?.message?.content || ""
  } catch (error) {
    console.error("Groq API error:", error)
    return `[API Error] Unable to connect to AI service. Please check your API key and try again.`
  }
}
