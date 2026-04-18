import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  try {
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
        status: "PENDING",
      },
    })

    return NextResponse.json(loan, { status: 201 })
  } catch (error: any) {
    console.error("Failed to create public application:", error)

    // Handle unique constraint violation (duplicate CIN)
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: "This CIN is already associated with an existing application. Please use a different CIN or contact support." },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
