import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const configs = await prisma.agentConfiguration.findMany()

    return NextResponse.json(configs)
  } catch (error) {
    console.error("Failed to fetch agent configs:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const { agentName, parameters, enabled } = body

    const config = await prisma.agentConfiguration.upsert({
      where: { agentName },
      update: {
        ...(parameters && { parameters }),
        ...(enabled !== undefined && { enabled }),
      },
      create: {
        agentName,
        parameters: parameters || {},
        enabled: enabled !== undefined ? enabled : true,
      },
    })

    return NextResponse.json(config)
  } catch (error) {
    console.error("Failed to save agent config:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
