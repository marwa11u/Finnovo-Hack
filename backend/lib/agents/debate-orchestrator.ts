import { prisma } from "@/lib/prisma"
import { getAgentPrompt, getAgentName } from "./prompts"
import { streamAgentResponse, AgentMessage } from "./claude-client"
import {
  calculateFICO,
  calculateDTI,
  checkDocuments,
  checkCentraleDesCheques,
  extractCINData,
  calculateRevenueProjection,
  calculateRiskMetrics,
} from "./tools"
import { DEMO_AGENT_RESPONSES } from "./demo-responses"
import { AgentRole } from "@prisma/client"

// Demo mode flag - use mock responses if no valid API key
const DEMO_MODE = !process.env.GROQ_API_KEY || process.env.GROQ_API_KEY?.includes("your-groq-key")

if (DEMO_MODE) {
  console.log("🎭 DEMO MODE ACTIVE - Using mock AI responses for testing")
}

const AGENT_SEQUENCE: AgentRole[] = [
  "COMPLIANCE_OFFICER",
  "CUSTOMER_ADVOCATE",
  "RISK_MANAGER",
  "PRODUCT_STRATEGIST",
  "LOAN_OFFICER",
]

export async function* orchestrateDebate(loanId: string) {
  const application = await prisma.loanApplication.findUnique({
    where: { id: loanId },
    include: { documents: true },
  })

  if (!application) {
    throw new Error("Application not found")
  }

  let messageIndex = 0
  const conversationHistory: AgentMessage[] = []

  // Add application context to the conversation
  const context = `Loan Application Details:
- Applicant: ${application.applicantName}
- CIN: ${application.cin}
- Phone: ${application.phone}
- Email: ${application.email}
- Loan Amount: ${application.loanAmount} TND
- Loan Type: ${application.loanType}
- Purpose: ${application.purpose}
- Term: ${application.termMonths} months
- Monthly Income: ${application.monthlyIncome} TND
- Credit Score: ${application.creditScore || "Not provided"}
- DTI Ratio: ${application.dtiRatio || "Not provided"}%
- Total Assets: ${application.totalAssets || "Not provided"} TND

Documents Uploaded: ${application.documents.length} documents

Please analyze this loan application according to your role. Provide detailed analysis with specific metrics and recommendations.`

  conversationHistory.push({
    role: "user",
    content: context,
  })

  for (const agentRole of AGENT_SEQUENCE) {
    const agentName = getAgentName(agentRole)
    const systemPrompt = getAgentPrompt(agentRole)

    let fullContent = ""
    let toolOutput = {}

    if (DEMO_MODE) {
      // Use demo responses instead of calling API
      const demoResponse = DEMO_AGENT_RESPONSES[agentRole as keyof typeof DEMO_AGENT_RESPONSES]
      fullContent = demoResponse.content
      toolOutput = demoResponse.toolOutput

      // Simulate streaming by yielding chunks
      const words = fullContent.split(' ')
      let currentContent = ""

      for (let i = 0; i < words.length; i++) {
        currentContent += (i > 0 ? " " : "") + words[i]

        // Yield periodic chunks
        if (i % 5 === 0 || i === words.length - 1) {
          yield {
            agentName,
            role: agentRole,
            content: currentContent,
            toolOutput: i === words.length - 1 ? toolOutput : undefined,
            isComplete: i === words.length - 1,
          }
        }

        // Small delay to simulate streaming
        await new Promise(resolve => setTimeout(resolve, 100))
      }
    } else {
      // Normal API mode
      // Add agent-specific context
      let agentContext = ""
      let previousAgentContext = ""

      // Build context from previous agents
      if (conversationHistory.length > 1) {
        const previousAgents = conversationHistory.slice(1) // Skip initial user context
        previousAgentContext = "\n\n**PREVIOUS AGENT ANALYSES:**\n" +
          previousAgents.map((msg, idx) =>
            `---\n${msg.role}\n${msg.content}\n---`
          ).join("\n\n")
      }

      if (agentRole === "COMPLIANCE_OFFICER") {
        const docChecks = checkDocuments(application.documents)
        const cinData = extractCINData(application.documents, application.cin)
        agentContext = `\n\n**DOCUMENT VERIFICATION RESULTS:**\n${JSON.stringify(
          docChecks,
          null,
          2
        )}\n\n**CIN DATA:**\n${JSON.stringify(cinData, null, 2)}`
      } else if (agentRole === "CUSTOMER_ADVOCATE") {
        const currentDTI = calculateDTI(application, false) // Current DTI without loan
        const projectedDTI = calculateDTI(application, true) // Projected DTI with loan
        agentContext = `\n\n**DTI ANALYSIS (CURRENT):**\n${JSON.stringify(currentDTI, null, 2)}\n\n**DTI ANALYSIS (PROJECTED WITH LOAN):**\n${JSON.stringify(projectedDTI, null, 2)}`
      } else if (agentRole === "RISK_MANAGER") {
        const ficoScore = calculateFICO(application, application.documents)
        const centraleStatus = checkCentraleDesCheques(application.cin)
        const projectedDTI = calculateDTI(application, true) // Projected DTI with loan
        agentContext = `\n\n**FICO SCORE BREAKDOWN:**\n${JSON.stringify(
          ficoScore,
          null,
          2
        )}\n\n**CENTRALE DES CHÈQUES STATUS:**\n${JSON.stringify(
          centraleStatus,
          null,
          2
        )}\n\n**PROJECTED DTI (WITH LOAN):**\n${JSON.stringify(projectedDTI, null, 2)}`
      } else if (agentRole === "PRODUCT_STRATEGIST") {
        agentContext = `\n\n**BUSINESS CONTEXT:**\nLoan Amount: ${application.loanAmount} TND\nTerm: ${application.termMonths} months\nLoan Type: ${application.loanType}\nPurpose: ${application.purpose}\n\nCalculate revenue potential, ROI, and customer lifetime value based on these parameters.`
      } else if (agentRole === "LOAN_OFFICER") {
        agentContext = `\n\n**FINAL DECISION MAKING:**\nYou have reviewed all previous agent analyses. Now make your final decision.\n\nReview the Compliance Officer's findings, Customer Advocate's affordability analysis, Risk Manager's risk assessment, and Product Strategist's business case.\n\nUse your qualitative scorecard and decision framework to render a final, actionable decision.`
      }

      const messagesWithContext = [
        ...conversationHistory,
        {
          role: "user" as const,
          content: `${agentContext}${previousAgentContext}\n\n**LOAN APPLICATION DETAILS:**\n${conversationHistory[conversationHistory.length - 1].content}`,
        },
      ]

      // Stream the agent's response
      const stream = await streamAgentResponse(
        systemPrompt,
        messagesWithContext,
        agentName,
        agentRole
      )

      for await (const chunk of stream) {
        fullContent = chunk.content

        // Add tool output for relevant agents
        if (agentRole === "COMPLIANCE_OFFICER") {
          chunk.toolOutput = {
            documentStatus: checkDocuments(application.documents),
            cinData: extractCINData(application.documents, application.cin),
          }
        } else if (agentRole === "CUSTOMER_ADVOCATE") {
          const currentDTI = calculateDTI(application, false)
          const projectedDTI = calculateDTI(application, true)
          chunk.toolOutput = {
            currentDTI,
            projectedDTI,
            affordabilityAnalysis: {
              disposableIncome: projectedDTI.disposableIncome,
              essentialExpenses: 650, // Tunisian average
              trueDisposableIncome: projectedDTI.disposableIncome - 650,
            },
          }
        } else if (agentRole === "RISK_MANAGER") {
          const ficoScore = calculateFICO(application, application.documents)
          const centraleStatus = checkCentraleDesCheques(application.cin)
          const riskMetrics = calculateRiskMetrics(application)
          chunk.toolOutput = {
            ficoScore,
            centraleStatus,
            riskMetrics,
          }
        } else if (agentRole === "PRODUCT_STRATEGIST") {
          const revenueProjection = calculateRevenueProjection(application)
          const fitScore = Math.floor(Math.random() * 30) + 70
          chunk.toolOutput = {
            revenueProjection,
            fitScore,
            crossSellOpportunities: [
              "Salary Account",
              "Credit Life Insurance",
              "Mobile Banking",
              "High-Yield Savings",
            ],
          }
        } else if (agentRole === "LOAN_OFFICER") {
          const content = chunk.content.toLowerCase()
          if (content.includes("approve")) {
            chunk.finalVerdict = "APPROVE"
          } else if (content.includes("reject")) {
            chunk.finalVerdict = "REJECT"
          } else {
            chunk.finalVerdict = "REQUEST_MORE_INFO"
          }
        }

        yield chunk
      }
    }

    // Check if Compliance Officer rejected - terminate debate early
    if (agentRole === "COMPLIANCE_OFFICER") {
      const content = fullContent.toLowerCase()
      if (content.includes("reject") || content.includes("rejected")) {
        // Compliance rejection - terminate debate
        const terminationChunk: {
          agentName: string
          role: string
          content: string
          isComplete: boolean
          finalVerdict: "APPROVE" | "REJECT" | "REQUEST_MORE_INFO"
        } = {
          agentName: "System",
          role: "SYSTEM",
          content: "🛑 **Debate Terminated Early**\n\nThe Compliance Officer has rejected this application due to regulatory non-compliance. No further review is required as the application does not meet basic BCT requirements.\n\n**Next Steps:**\n- Please review the Compliance Officer's findings above\n- Address the identified compliance issues\n- Submit a new application with corrected information",
          isComplete: true,
          finalVerdict: "REJECT",
        }

        // Save termination message
        await prisma.agentDebateMessage.create({
          data: {
            applicationId: loanId,
            agentName: "System",
            agentRole: "COMPLIANCE_OFFICER", // Use compliance officer role for termination
            content: terminationChunk.content,
            toolOutput: JSON.stringify({ terminated: true, reason: "compliance_rejection" }),
            messageIndex: messageIndex++,
          },
        })

        yield terminationChunk
        return // Stop the debate
      }
    }

    // Save the message to database
    await prisma.agentDebateMessage.create({
      data: {
        applicationId: loanId,
        agentName: agentName,
        agentRole: agentRole,
        content: fullContent,
        toolOutput: JSON.stringify(toolOutput || {}),
        messageIndex: messageIndex++,
      },
    })

    // Add to conversation history for next agent
    conversationHistory.push({
      role: "assistant",
      content: fullContent,
    })
  }
}

export async function getDebateMessages(loanId: string) {
  return prisma.agentDebateMessage.findMany({
    where: { applicationId: loanId },
    orderBy: { messageIndex: "asc" },
  })
}
