import { NextRequest } from "next/server"
import { orchestrateDebate, getDebateMessages } from "@/lib/agents/debate-orchestrator"
import { prisma } from "@/lib/prisma"

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: loanId } = await params

  // Verify the loan application exists
  const loan = await prisma.loanApplication.findUnique({
    where: { id: loanId }
  })

  if (!loan) {
    return new Response("Loan application not found", { status: 404 })
  }

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of orchestrateDebate(loanId)) {
          const data = `data: ${JSON.stringify(chunk)}\n\n`
          controller.enqueue(encoder.encode(data))
        }
        controller.close()
      } catch (error) {
        console.error("Debate stream error:", error)
        controller.error(error)
      }
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: loanId } = await params

    // Verify the loan application exists
    const loan = await prisma.loanApplication.findUnique({
      where: { id: loanId }
    })

    if (!loan) {
      return new Response("Loan application not found", { status: 404 })
    }

    // Return existing debate messages
    const messages = await getDebateMessages(loanId)

    return Response.json(messages)
  } catch (error) {
    console.error("Failed to fetch debate messages:", error)
    return Response.json({ error: "Failed to fetch debate messages" }, { status: 500 })
  }
}
