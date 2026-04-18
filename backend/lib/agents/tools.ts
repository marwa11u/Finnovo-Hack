import { LoanApplication, LoanDocument } from "@prisma/client"

export interface DocumentCheckResult {
  type: string
  status: "verified" | "failed" | "missing"
  message: string
}

export interface FICOBreakdown {
  paymentHistory: number // 35%
  employment: number // 25%
  assets: number // 20%
  utilization: number // 10%
  history: number // 10%
  total: number
}

export interface DTIAnalysis {
  ratio: number
  status: "healthy" | "acceptable" | "risky"
  monthlyIncome: number
  monthlyDebtPayments: number
  disposableIncome: number
}

export interface CentraleStatus {
  hasIncidents: boolean
  incidentCount: number
  status: "clear" | "minor" | "major"
}

export function calculateFICO(
  application: LoanApplication,
  documents: LoanDocument[]
): FICOBreakdown {
  let paymentHistory = 0
  let employment = 0
  let assets = 0
  let utilization = 0
  let history = 0

  // Payment History (35%)
  if (application.creditScore && application.creditScore > 700) {
    paymentHistory = 35
  } else if (application.creditScore && application.creditScore > 600) {
    paymentHistory = 25
  } else if (application.creditScore) {
    paymentHistory = 15
  } else {
    paymentHistory = 20 // Neutral
  }

  // Employment Stability (25%)
  // This is a simplified version - in production, you'd check actual employment history
  const hasSalaryCertificate = documents.some(
    (d) => d.fileType === "SALARY_CERTIFICATE"
  )
  const hasPayslips = documents.some((d) => d.fileType === "PAYSLIP")
  const hasCNSS = documents.some((d) => d.fileType === "CNSS_HISTORY")

  if (hasSalaryCertificate && hasPayslips && hasCNSS) {
    employment = 25
  } else if (hasSalaryCertificate && hasPayslips) {
    employment = 18
  } else if (hasSalaryCertificate) {
    employment = 12
  }

  // Assets & Net Worth (20%)
  if (application.totalAssets && application.totalAssets > 100000) {
    assets = 20
  } else if (application.totalAssets && application.totalAssets > 50000) {
    assets = 15
  } else if (application.totalAssets && application.totalAssets > 20000) {
    assets = 10
  } else if (application.totalAssets) {
    assets = 5
  }

  // Credit Utilization (10%)
  if (application.dtiRatio && application.dtiRatio < 30) {
    utilization = 10
  } else if (application.dtiRatio && application.dtiRatio < 50) {
    utilization = 6
  } else if (application.dtiRatio) {
    utilization = 3
  }

  // Credit History (10%)
  if (application.creditScore && application.creditScore > 750) {
    history = 10
  } else if (application.creditScore && application.creditScore > 650) {
    history = 7
  } else if (application.creditScore) {
    history = 4
  }

  const total = paymentHistory + employment + assets + utilization + history

  return {
    paymentHistory,
    employment,
    assets,
    utilization,
    history,
    total,
  }
}

export function calculateDTI(application: LoanApplication, includeLoanPayment: boolean = false): DTIAnalysis {
  const monthlyIncome = application.monthlyIncome
  const existingDTI = application.dtiRatio || 0

  // Calculate existing debt payments
  const existingDebtPayments = (monthlyIncome * existingDTI) / 100

  // Estimate loan payment (rough estimate: loan amount / term months)
  const estimatedLoanPayment = includeLoanPayment
    ? (application.loanAmount / application.termMonths) * 1.15 // Include ~15% interest
    : 0

  const totalMonthlyDebtPayments = existingDebtPayments + estimatedLoanPayment
  const totalDTIRatio = (totalMonthlyDebtPayments / monthlyIncome) * 100

  // Tunisian essential expenses estimate
  const essentialExpenses = 650 // Average: Housing 400 + Food 250
  const trueDisposableIncome = monthlyIncome - totalMonthlyDebtPayments - essentialExpenses

  let status: "healthy" | "acceptable" | "risky"
  if (totalDTIRatio < 35) {
    status = "healthy"
  } else if (totalDTIRatio < 43) {
    status = "acceptable"
  } else {
    status = "risky"
  }

  return {
    ratio: Math.round(totalDTIRatio),
    status,
    monthlyIncome,
    monthlyDebtPayments: Math.round(totalMonthlyDebtPayments),
    disposableIncome: Math.round(trueDisposableIncome),
  }
}

export function checkDocuments(
  documents: LoanDocument[]
): DocumentCheckResult[] {
  const requiredDocs = [
    { type: "CIN", name: "National ID (CIN)" },
    { type: "SALARY_CERTIFICATE", name: "Salary Certificate" },
    { type: "PAYSLIP", name: "Payslips (3 months)" },
    { type: "CNSS_HISTORY", name: "CNSS History" },
    { type: "BANK_STATEMENT", name: "Bank Statement (3 months)" },
    { type: "QUOTE", name: "Quote/Estimate" },
    { type: "PROOF_OF_ADDRESS", name: "Proof of Address" },
  ]

  return requiredDocs.map((doc) => {
    const found = documents.find((d) => d.fileType === doc.type)

    if (!found) {
      return {
        type: doc.name,
        status: "missing",
        message: "Document not uploaded",
      }
    }

    if (found.aiVerified) {
      return {
        type: doc.name,
        status: "verified",
        message: "Verified by AI",
      }
    }

    return {
      type: doc.name,
      status: "verified",
      message: "Document uploaded",
    }
  })
}

export function checkCentraleDesCheques(cin: string): CentraleStatus {
  // This is a placeholder - in production, you'd integrate with the actual Centrale des Chèques API
  // For demo purposes, we'll simulate a random check
  const random = Math.random()

  if (random > 0.8) {
    return {
      hasIncidents: true,
      incidentCount: Math.floor(Math.random() * 3) + 1,
      status: "major",
    }
  } else if (random > 0.6) {
    return {
      hasIncidents: true,
      incidentCount: 1,
      status: "minor",
    }
  }

  return {
    hasIncidents: false,
    incidentCount: 0,
    status: "clear",
  }
}

export function extractCINData(
  documents: LoanDocument[],
  applicationCIN?: string
): { nameOnDocument?: string; cinNumber?: string; isValid: boolean; formatValid?: boolean } {
  const cinDoc = documents.find((d) => d.fileType === "CIN")

  if (!cinDoc) {
    return { isValid: false, formatValid: false }
  }

  // Check CIN format (8 digits)
  let formatValid = true
  if (applicationCIN) {
    formatValid = /^\d{8}$/.test(applicationCIN)
  }

  if (!cinDoc.extractedData) {
    return { isValid: false, formatValid }
  }

  const data = cinDoc.extractedData as any

  // Check if name matches exactly
  let nameMatches = false
  if (data.name && cinDoc.application?.applicantName) {
    // Simple exact match comparison
    nameMatches = data.name.toLowerCase() === cinDoc.application.applicantName.toLowerCase()
  }

  return {
    nameOnDocument: data.name,
    cinNumber: data.cinNumber,
    isValid: !!(data.name && data.cinNumber) && formatValid && nameMatches,
    formatValid,
  }
}

export function calculateRevenueProjection(application: LoanApplication): {
  interestIncome: number
  feeIncome: number
  totalRevenue: number
  roi: number
  monthlyPayment: number
} {
  // Estimate interest rate based on credit score
  let interestRate = 0.08 // Base rate 8%
  if (application.creditScore) {
    if (application.creditScore >= 750) {
      interestRate = 0.065 // Excellent credit
    } else if (application.creditScore >= 700) {
      interestRate = 0.075 // Good credit
    } else if (application.creditScore >= 650) {
      interestRate = 0.09 // Fair credit
    } else if (application.creditScore >= 600) {
      interestRate = 0.11 // Poor credit
    } else {
      interestRate = 0.13 // Very poor credit
    }
  }

  // Calculate monthly payment with interest
  const monthlyRate = interestRate / 12
  const termMonths = application.termMonths
  const monthlyPayment = (application.loanAmount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -termMonths))

  // Total interest income over loan life
  const totalInterest = (monthlyPayment * termMonths) - application.loanAmount

  // Fee income (origination fee 1.5%, processing fee 200 TND)
  const originationFee = application.loanAmount * 0.015
  const processingFee = 200
  const totalFees = originationFee + processingFee

  const totalRevenue = totalInterest + totalFees
  const roi = (totalRevenue / application.loanAmount) * 100

  return {
    interestIncome: Math.round(totalInterest),
    feeIncome: Math.round(totalFees),
    totalRevenue: Math.round(totalRevenue),
    roi: Math.round(roi * 10) / 10,
    monthlyPayment: Math.round(monthlyPayment),
  }
}

export function calculateRiskMetrics(application: LoanApplication): {
  probabilityOfDefault: number
  lossGivenDefault: number
  expectedLoss: number
  riskGrade: string
} {
  // Calculate PD based on credit score
  let pd = 0.05 // Base PD 5%
  if (application.creditScore) {
    if (application.creditScore >= 750) {
      pd = 0.008 // 0.8%
    } else if (application.creditScore >= 700) {
      pd = 0.02 // 2%
    } else if (application.creditScore >= 650) {
      pd = 0.045 // 4.5%
    } else if (application.creditScore >= 600) {
      pd = 0.09 // 9%
    } else if (application.creditScore >= 550) {
      pd = 0.15 // 15%
    } else {
      pd = 0.25 // 25%
    }
  }

  // Adjust PD based on DTI
  if (application.dtiRatio) {
    if (application.dtiRatio > 50) {
      pd += 0.05
    } else if (application.dtiRatio > 40) {
      pd += 0.03
    } else if (application.dtiRatio < 30) {
      pd -= 0.01
    }
  }

  // LGD for unsecured personal loans (higher in Tunisia)
  const lgd = 0.70 // 70%

  // Expected Loss = PD × LGD × Exposure
  const expectedLoss = pd * lgd * application.loanAmount

  // Risk Grade
  let riskGrade = "C"
  if (pd < 0.01) {
    riskGrade = "A"
  } else if (pd < 0.03) {
    riskGrade = "B"
  } else if (pd < 0.06) {
    riskGrade = "C"
  } else if (pd < 0.12) {
    riskGrade = "D"
  } else {
    riskGrade = "E"
  }

  return {
    probabilityOfDefault: Math.round(pd * 1000) / 10, // As percentage
    lossGivenDefault: Math.round(lgd * 100), // As percentage
    expectedLoss: Math.round(expectedLoss),
    riskGrade,
  }
}
