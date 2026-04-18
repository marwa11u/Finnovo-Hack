import { NextResponse } from "next/server"
import { writeFile, mkdir } from "fs/promises"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import path from "path"

export async function POST(req: Request) {
  try {
    // Allow public uploads for the /apply page
    const session = await getServerSession(authOptions)
    const formData = await req.formData()
    const file = formData.get("file") as File
    const documentType = formData.get("documentType") as string
    const loanId = formData.get("loanId") as string

    if (!file || !documentType || !loanId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Verify the loan application exists
    const loan = await prisma.loanApplication.findUnique({
      where: { id: loanId }
    })

    if (!loan) {
      return NextResponse.json(
        { error: "Loan application not found" },
        { status: 404 }
      )
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const uploadsDir = path.join(process.cwd(), "public", "uploads", loanId)
    await mkdir(uploadsDir, { recursive: true })

    const uniqueFileName = `${Date.now()}-${file.name}`
    const filePath = path.join(uploadsDir, uniqueFileName)
    await writeFile(filePath, buffer)

    const relativePath = `/uploads/${loanId}/${uniqueFileName}`

    const document = await prisma.loanDocument.create({
      data: {
        applicationId: loanId,
        fileName: file.name,
        fileType: documentType as any,
        filePath: relativePath,
      }
    })

    return NextResponse.json(document)
  } catch (error) {
    console.error("Failed to upload document:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
