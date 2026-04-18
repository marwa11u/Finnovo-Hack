import { PrismaClient, LoanType, LoanStatus, DocType, AgentRole, Role } from "@prisma/client"
import bcrypt from "bcrypt"

const prisma = new PrismaClient()

async function main() {
  console.log("Starting seed...")

  // Create admin user
  const hashedPassword = await bcrypt.hash("admin123", 12)
  const admin = await prisma.user.upsert({
    where: { email: "admin@bffbank.tn" },
    update: {},
    create: {
      email: "admin@bffbank.tn",
      name: "Admin User",
      password: hashedPassword,
      role: Role.ADMIN,
    },
  })
  console.log("Created admin user:", admin.email)

  // Create sample loan applications
  const loans = [
    {
      applicantName: "Ahmed Ben Ahmed",
      cin: "01234567",
      phone: "+216 71 123 456",
      email: "ahmed.benahmed@email.tn",
      loanAmount: 13450,
      loanType: LoanType.PERSONAL,
      purpose: "Home renovation",
      termMonths: 48,
      monthlyIncome: 3200,
      creditScore: 817,
      dtiRatio: 28.5,
      totalAssets: 85000,
      status: LoanStatus.PENDING,
    },
    {
      applicantName: "Fatma Trabelsi",
      cin: "12345678",
      phone: "+216 72 234 567",
      email: "fatma.trabelsi@email.tn",
      loanAmount: 25000,
      loanType: LoanType.HOUSING,
      purpose: "Apartment purchase",
      termMonths: 240,
      monthlyIncome: 4500,
      creditScore: 750,
      dtiRatio: 32.0,
      totalAssets: 120000,
      status: LoanStatus.APPROVED,
    },
    {
      applicantName: "Mohamed Bouazizi",
      cin: "23456789",
      phone: "+216 73 345 678",
      email: "mohamed.bouazizi@email.tn",
      loanAmount: 45000,
      loanType: LoanType.BUSINESS,
      purpose: "Business expansion",
      termMonths: 60,
      monthlyIncome: 5800,
      creditScore: 680,
      dtiRatio: 45.0,
      totalAssets: 95000,
      status: LoanStatus.REJECTED,
    },
    {
      applicantName: "Sarra Mejri",
      cin: "34567890",
      phone: "+216 74 456 789",
      email: "sarra.mejri@email.tn",
      loanAmount: 18000,
      loanType: LoanType.AUTO,
      purpose: "Car purchase",
      termMonths: 60,
      monthlyIncome: 3800,
      creditScore: 720,
      dtiRatio: 35.0,
      totalAssets: 65000,
      status: LoanStatus.UNDER_REVIEW,
    },
    {
      applicantName: "Youssef Haddad",
      cin: "45678901",
      phone: "+216 75 567 890",
      email: "youssef.haddad@email.tn",
      loanAmount: 15000,
      loanType: LoanType.EDUCATION,
      purpose: "Master's degree tuition",
      termMonths: 36,
      monthlyIncome: 2800,
      creditScore: 690,
      dtiRatio: 38.0,
      totalAssets: 35000,
      status: LoanStatus.PENDING,
    },
    {
      applicantName: "Leila Kallel",
      cin: "56789012",
      phone: "+216 76 678 901",
      email: "leila.kallel@email.tn",
      loanAmount: 30000,
      loanType: LoanType.PERSONAL,
      purpose: "Debt consolidation",
      termMonths: 48,
      monthlyIncome: 4200,
      creditScore: 780,
      dtiRatio: 30.0,
      totalAssets: 110000,
      status: LoanStatus.APPROVED,
    },
  ]

  for (const loanData of loans) {
    const loan = await prisma.loanApplication.create({
      data: loanData,
    })
    console.log("Created loan:", loan.applicantName)

    // Add some sample documents for the first loan (Ahmed Ben Ahmed)
    if (loan.cin === "01234567") {
      const documents = [
        {
          applicationId: loan.id,
          fileName: "cin_ahmed_bensalah.pdf",
          fileType: DocType.CIN,
          filePath: "/uploads/sample/cin.pdf",
          aiVerified: true,
          extractedData: {
            name: "Ahmed Ben Ahmed",
            cinNumber: "01234567",
            dateOfBirth: "1985-05-15",
            placeOfBirth: "Tunis",
          },
        },
        {
          applicationId: loan.id,
          fileName: "salary_certificate.pdf",
          fileType: DocType.SALARY_CERTIFICATE,
          filePath: "/uploads/sample/salary.pdf",
          aiVerified: true,
          extractedData: {
            employer: "Company ABC",
            monthlySalary: 3200,
            employmentDate: "2020-01-01",
          },
        },
        {
          applicationId: loan.id,
          fileName: "payslip_jan.pdf",
          fileType: DocType.PAYSLIP,
          filePath: "/uploads/sample/payslip1.pdf",
          aiVerified: true,
        },
        {
          applicationId: loan.id,
          fileName: "bank_statement.pdf",
          fileType: DocType.BANK_STATEMENT,
          filePath: "/uploads/sample/bank.pdf",
          aiVerified: true,
        },
      ]

      for (const doc of documents) {
        await prisma.loanDocument.create({ data: doc })
      }
      console.log("Created documents for:", loan.applicantName)

      // Create pre-seeded debate for Ahmed Ben Ahmed (CIN name mismatch scenario)
      const debateMessages = [
        {
          applicationId: loan.id,
          agentName: "Compliance Officer",
          agentRole: AgentRole.COMPLIANCE_OFFICER,
          content: "I've reviewed the application and documents for Mr. Ahmed Ben Ahmed. Unfortunately, I've identified a critical compliance issue:\n\n**Document Verification Results:**\n- CIN: ✅ Uploaded (Verified)\n- Salary Certificate: ✅ Uploaded (Verified)\n- Payslips: ✅ Uploaded (Verified)\n- Bank Statement: ✅ Uploaded (Verified)\n- CNSS History: ❌ Missing\n- Quote/Estimate: ❌ Missing\n- Proof of Address: ❌ Missing\n\n**Critical Issue - CIN Name Mismatch:**\nThe document shows 'Ahmed Ben Ahmed' but the CIN record shows 'Ahmed Bensalah' (without the space). This discrepancy violates BCT regulation on identity verification standards.\n\n**Compliance Verdict:** ❌ REJECTED\n\nPer BCT Circular 2021/03, all identity documents must match exactly. The applicant must provide a corrected CIN or an official explanation from the civil registry.\n\nMissing documents (CNSS, Quote, Proof of Address) must also be submitted.",
          messageIndex: 0,
        },
        {
          applicationId: loan.id,
          agentName: "Customer Advocate",
          agentRole: AgentRole.CUSTOMER_ADVOCATE,
          content: "I respectfully disagree with the Compliance Officer's rejection based solely on a minor typographical discrepancy.\n\n**Affordability Analysis:**\n- DTI Ratio: 28.5% (Healthy - well below 35% threshold)\n- Monthly Income: 3,200 TND\n- Loan Payment: ~320 TND/month\n- Disposable Income: 2,280 TND/month\n- Status: ✅ Affordable\n\n**Segment Analysis:**\n- First-time borrower: Yes\n- Age Group: 35-40 (prime working age)\n- Stable Employment: 4+ years\n- Credit Score: 817 (Excellent)\n\n**Recommendation:**\nThis is a minor administrative issue, not a credit risk. The name discrepancy is clearly a typo ('Ben Salah' vs 'Bensalah'). Rather than rejecting a qualified applicant, we should:\n1. Request official clarification from civil registry\n2. Allow applicant to submit corrected documentation\n3. Continue with credit assessment\n\n**Verdict:** Conditional approval pending documentation correction.",
          messageIndex: 1,
        },
        {
          applicationId: loan.id,
          agentName: "Risk Manager",
          agentRole: AgentRole.RISK_MANAGER,
          content: "**FICO Score Breakdown:**\n- Payment History: 35/35 (Excellent - no defaults)\n- Employment Stability: 23/25 (4+ years tenure)\n- Assets & Net Worth: 18/20 (85,000 TND total assets)\n- Credit Utilization: 8/10 (Low utilization)\n- Credit History: 7/10 (Limited but positive)\n\n**Total FICO Score: 817/850** (Excellent)\n\n**Centrale des Chèques Status:** ✅ Clear (No incidents)\n\n**Risk Assessment:**\n- PD (Probability of Default): 2.1% (Very Low)\n- LGD (Loss Given Default): 35%\n- EL (Expected Loss): 0.74% (Minimal)\n\n**Collateral Assessment:**\nNo collateral provided, but strong debt service capacity demonstrated.\n\n**Position:**\nFrom a pure credit risk perspective, this is an excellent application. The CIN discrepancy is a compliance issue, not a credit risk indicator. The applicant's credit history (817 score), stable income, and low DTI (28.5%) indicate very low default risk.\n\n**Recommendation:** Approve subject to compliance resolution.",
          messageIndex: 2,
        },
        {
          applicationId: loan.id,
          agentName: "Product Strategist",
          agentRole: AgentRole.PRODUCT_STRATEGIST,
          content: "**Product Fit Analysis:**\n- Loan Type: Personal Loan (Home Renovation)\n- Amount: 13,450 TND\n- Term: 48 months\n- Fit Score: 78/100\n\n**Revenue Assessment:**\n- Interest Income: ~2,400 TND over 4 years\n- Fee Income: ~200 TND (processing, administration)\n- Lifetime Value Potential: High\n- Cross-Sell Opportunities:\n  - Savings account (High probability)\n  - Insurance products (Medium probability)\n  - Credit card (Medium probability)\n  - Mobile banking adoption (High probability)\n\n**Market Position:**\nThis customer fits our prime segment profile. Strong credit score, stable income, and first-time borrower status make them ideal for building long-term relationship.\n\n**Recommendation:**\nFrom a business perspective, we want this customer. The CIN issue is resolvable within 7-10 days. Recommend conditional approval with documentation requirements.\n\n**Action Items:**\n1. Approve in principle subject to CIN correction\n2. Prepare cross-sell packages for loan closing\n3. Assign relationship manager for long-term development",
          messageIndex: 3,
        },
        {
          applicationId: loan.id,
          agentName: "Loan Officer",
          agentRole: AgentRole.LOAN_OFFICER,
          content: "**Final Decision Synthesis:**\n\nAfter reviewing all agent inputs, here's my assessment:\n\n**Compliance:** Critical issue identified - CIN name mismatch (Ben Salah vs Bensalah)\n**Credit Risk:** Excellent - 817 FICO score, low DTI, clear Centrale check\n**Affordability:** Strong - 28.5% DTI with 2,280 TND disposable income\n**Business Case:** Positive - Good revenue potential and cross-sell opportunities\n\n**Balancing Factors:**\nWhile the Risk, Customer Advocate, and Product Strategist all recommend approval based on strong credit fundamentals, the Compliance Officer has raised a valid regulatory concern.\n\n**FINAL VERDICT: REQUEST_MORE_INFO**\n\n**Rationale:**\nThe application demonstrates strong creditworthiness but cannot proceed without compliance clearance. Per BCT regulations, identity verification is a prerequisite, not a condition.\n\n**Required Actions:**\n1. Applicant must submit corrected CIN or official civil registry clarification\n2. Missing documents required: CNSS history, quote for renovation, proof of address\n3. Timeline: 10 business days to submit documentation\n4. Upon compliance clearance: Auto-approve with standard terms\n\n**Communication to Applicant:**\n'Your application shows excellent credit qualifications. However, we require additional documentation to complete our review. Please provide [list of missing docs] within 10 business days.'\n\nThis decision balances regulatory compliance with customer service principles.",
          messageIndex: 4,
        },
      ]

      for (const msg of debateMessages) {
        await prisma.agentDebateMessage.create({ data: msg })
      }
      console.log("Created debate messages for:", loan.applicantName)
    }
  }

  // Create default agent configurations
  const agentConfigs = [
    {
      agentName: "Compliance Officer",
      parameters: {
        riskTolerance: "low",
        kycStrictness: "high",
        bctCompliance: "strict",
      },
      enabled: true,
    },
    {
      agentName: "Customer Advocate",
      parameters: {
        riskTolerance: "medium",
        underservedFocus: "high",
        dtiThreshold: 43,
      },
      enabled: true,
    },
    {
      agentName: "Risk Manager",
      parameters: {
        riskTolerance: "low",
        minCreditScore: 650,
        maxDTI: 43,
      },
      enabled: true,
    },
    {
      agentName: "Product Strategist",
      parameters: {
        riskTolerance: "medium",
        crossSellFocus: "high",
        revenuePriority: "medium",
      },
      enabled: true,
    },
    {
      agentName: "Loan Officer",
      parameters: {
        decisionAuthority: "full",
        complianceOverride: false,
      },
      enabled: true,
    },
  ]

  for (const config of agentConfigs) {
    await prisma.agentConfiguration.upsert({
      where: { agentName: config.agentName },
      update: config,
      create: config,
    })
  }
  console.log("Created agent configurations")

  console.log("Seed completed successfully!")
}

main()
  .catch((e) => {
    console.error("Seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
