import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const loans = await prisma.loanApplication.findMany({
      include: {
        _count: {
          select: { documents: true }
        }
      },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(loans)
  } catch (error) {
    console.error("Failed to fetch loans:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()

    const loan = await prisma.loanApplication.create({
      data: {
        applicantName: body.applicantName,
        cin: body.cin,
        phone: body.phone,
        email: body.email,
        loanAmount: parseFloat(body.loanAmount),
        loanType: body.loanType,
        purpose: body.purpose,
        termMonths: parseInt(body.termMonths),
        monthlyIncome: parseFloat(body.monthlyIncome),
        creditScore: body.creditScore ? parseInt(body.creditScore) : null,
        dtiRatio: body.dtiRatio ? parseFloat(body.dtiRatio) : null,
        totalAssets: body.totalAssets ? parseFloat(body.totalAssets) : null,
      }
    })

    return NextResponse.json(loan, { status: 201 })
  } catch (error) {
    console.error("Failed to create loan:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
