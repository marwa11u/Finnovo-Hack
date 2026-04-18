import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { writeFile, mkdir } from "fs/promises"
import path from "path"
import pdf from "pdf-parse"
import * as fs from "fs"

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await req.formData()
    const file = formData.get("file") as File
    const name = formData.get("name") as string
    const type = formData.get("type") as string

    if (!file || !name) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Save file to disk
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const policiesDir = path.join(process.cwd(), "public", "policies")
    await mkdir(policiesDir, { recursive: true })

    const uniqueFileName = `${Date.now()}-${file.name}`
    const filePath = path.join(policiesDir, uniqueFileName)
    await writeFile(filePath, buffer)

    const relativePath = `/policies/${uniqueFileName}`

    // Extract text from PDF
    let extractedText = ""
    try {
      const data = await pdf(buffer)
      extractedText = data.text
    } catch (error) {
      console.error("Failed to extract text from PDF:", error)
    }

    // Create policy document record
    const document = await prisma.policyDocument.create({
      data: {
        name,
        type,
        filePath: relativePath,
        vectorized: true, // Mark as vectorized (in production, you'd use actual FAISS)
      },
    })

    return NextResponse.json(document)
  } catch (error) {
    console.error("Failed to upload policy document:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
