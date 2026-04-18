"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Upload, CheckCircle, XCircle, AlertCircle, Bot, Eye, AlertTriangle, ShieldCheck, Users, TrendingUp, Scale, ArrowLeft as ChevronLeft, Home } from "lucide-react"
import { toast } from "sonner"

interface FormData {
  applicantName: string
  cin: string
  phone: string
  email: string
  loanAmount: string
  loanType: string
  purpose: string
  termMonths: string
  monthlyIncome: string
}

const REQUIRED_DOCUMENTS = [
  { type: "CIN", name: "National ID (CIN)", required: true },
  { type: "SALARY_CERTIFICATE", name: "Salary Certificate", required: true },
  { type: "PAYSLIP", name: "Payslip (3 months)", required: true },
  { type: "CNSS_HISTORY", name: "CNSS History", required: true },
  { type: "BANK_STATEMENT", name: "Bank Statement (3 months)", required: true },
  { type: "QUOTE", name: "Quote/Estimate", required: true },
  { type: "PROOF_OF_ADDRESS", name: "Proof of Address", required: true },
]

export default function ApplyPage() {
  const router = useRouter()
  const [step, setStep] = useState<"form" | "documents" | "debate">("form")
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<FormData>({
    applicantName: "",
    cin: "",
    phone: "",
    email: "",
    loanAmount: "",
    loanType: "",
    purpose: "",
    termMonths: "",
    monthlyIncome: "",
  })

  const [documents, setDocuments] = useState<Record<string, File[]>>({})
  const [loanId, setLoanId] = useState<string | null>(null)
  const [debateMessages, setDebateMessages] = useState<any[]>([])

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const validateForm = () => {
    const required = [
      "applicantName",
      "cin",
      "phone",
      "email",
      "loanAmount",
      "loanType",
      "purpose",
      "termMonths",
      "monthlyIncome",
    ]

    for (const field of required) {
      if (!formData[field as keyof FormData]) {
        toast.error("Please fill in all required fields")
        return false
      }
    }

    if (!/^\d{8}$/.test(formData.cin)) {
      toast.error("CIN must be exactly 8 digits")
      return false
    }

    // Validate loan purpose is not a placeholder
    if (formData.purpose.length < 5 || formData.purpose.toLowerCase().includes("xxx")) {
      toast.error("Please provide a valid loan purpose (at least 5 characters)")
      return false
    }

    return true
  }

  const handleNext = async () => {
    if (!validateForm()) return

    setLoading(true)
    try {
      const response = await fetch("/api/public/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const loan = await response.json()
        setLoanId(loan.id)
        setStep("documents")
        toast.success("Application created successfully")
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || "Failed to create application")
      }
    } catch (error) {
      toast.error("An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleDocumentUpload = async (docType: string, files: FileList | null) => {
    if (!files || files.length === 0) return

    const file = files[0]
    const formData = new FormData()
    formData.append("file", file)
    formData.append("documentType", docType)
    formData.append("loanId", loanId!)

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (response.ok) {
        setDocuments((prev) => ({
          ...prev,
          [docType]: [...(prev[docType] || []), file],
        }))
        toast.success(`${file.name} uploaded successfully`)
      } else {
        toast.error("Failed to upload document")
      }
    } catch (error) {
      toast.error("An error occurred while uploading")
    }
  }

  const handleStartDebate = async () => {
    const uploadedCount = Object.keys(documents).length
    const requiredCount = REQUIRED_DOCUMENTS.filter((d) => d.required).length

    if (uploadedCount < requiredCount) {
      toast.error(`Please upload all required documents (${uploadedCount}/${requiredCount} uploaded)`)
      return
    }

    setLoading(true)
    setStep("debate")

    // Start the debate stream
    try {
      const response = await fetch(`/api/loans/${loanId}/debate`, {
        method: "POST",
      })

      if (response.ok) {
        const reader = response.body?.getReader()
        const decoder = new TextDecoder()

        while (true) {
          const { done, value } = await reader!.read()
          if (done) break

          const chunk = decoder.decode(value)
          const lines = chunk.split("\n")

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6))
                setDebateMessages((prev) => {
                  const existing = prev.findIndex((m) => m.agentName === data.agentName)
                  if (existing >= 0) {
                    const updated = [...prev]
                    updated[existing] = data
                    return updated
                  }
                  return [...prev, data]
                })
              } catch (e) {
                // Ignore parsing errors
              }
            }
          }
        }
      }
    } catch (error) {
      toast.error("Failed to start debate")
    } finally {
      setLoading(false)
    }
  }

  const getAgentColor = (agentName: string) => {
    if (agentName.includes("Compliance")) return "border-gray-500"
    if (agentName.includes("Advocate")) return "border-green-500"
    if (agentName.includes("Risk")) return "border-red-500"
    if (agentName.includes("Strategist")) return "border-purple-500"
    if (agentName.includes("Officer")) return "border-blue-500"
    return "border-gray-300"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 px-4 py-8 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 h-96 w-96 animate-float rounded-full bg-blue-400/5 dark:bg-blue-600/5"></div>
        <div className="absolute -bottom-40 -left-40 h-96 w-96 animate-float rounded-full bg-purple-400/5 dark:bg-purple-600/5" style={{animationDelay: '2s'}}></div>
      </div>

      <div className="relative mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8 animate-fade-in-down">
          <Link href="/" className="inline-flex items-center text-sm text-gray-600 transition-colors hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
          <div className="mt-6 text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 animate-pulse-glow items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 shadow-xl">
              <Bot className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold sm:text-5xl">
              <span className="gradient-text-blue">Apply for a Loan</span>
            </h1>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              AI-powered loan committee reviews your application in real-time
            </p>
          </div>
        </div>

        {/* Enhanced Progress Steps */}
        <Card className="mb-8 overflow-hidden border-2 shadow-xl animate-fade-in-up">
          <CardContent className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 dark:from-gray-800 dark:to-gray-900">
            <div className="flex items-center justify-between">
              <EnhancedStepIndicator
                number={1}
                label="Application"
                active={step === "form"}
                completed={step !== "form"}
                icon={<Bot className="h-4 w-4" />}
              />
              <div className="flex-1 h-1 mx-4 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                  style={{ width: step !== "form" ? "100%" : "0%" }}
                ></div>
              </div>
              <EnhancedStepIndicator
                number={2}
                label="Documents"
                active={step === "documents"}
                completed={step === "debate"}
                icon={<Upload className="h-4 w-4" />}
              />
              <div className="flex-1 h-1 mx-4 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                  style={{ width: step === "debate" ? "100%" : "0%" }}
                ></div>
              </div>
              <EnhancedStepIndicator
                number={3}
                label="AI Review"
                active={step === "debate"}
                completed={false}
                icon={<Eye className="h-4 w-4" />}
              />
            </div>
          </CardContent>
        </Card>

        {step === "form" && (
          <Card className="shadow-2xl animate-scale-in">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-900">
              <CardTitle className="text-2xl">Personal Information</CardTitle>
              <CardDescription className="text-base">
                Tell us about yourself and the loan you need
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 p-8">
              <div className="space-y-2">
                <Label htmlFor="applicantName">Full Name *</Label>
                <Input
                  id="applicantName"
                  value={formData.applicantName}
                  onChange={(e) => handleInputChange("applicantName", e.target.value)}
                  placeholder="Ahmed Ben Ahmed"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cin">CIN (National ID) *</Label>
                <Input
                  id="cin"
                  value={formData.cin}
                  onChange={(e) => handleInputChange("cin", e.target.value.replace(/\D/g, "").slice(0, 8))}
                  placeholder="01234567"
                  inputMode="numeric"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  placeholder="+216 XX XXX XXX"
                  inputMode="tel"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="ahmed@example.com"
                  inputMode="email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="loanAmount">Loan Amount (TND) *</Label>
                <Input
                  id="loanAmount"
                  type="number"
                  value={formData.loanAmount}
                  onChange={(e) => handleInputChange("loanAmount", e.target.value)}
                  placeholder="15000"
                  inputMode="numeric"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="loanType">Loan Type *</Label>
                <Select
                  value={formData.loanType}
                  onValueChange={(value) => handleInputChange("loanType", value)}
                >
                  <SelectTrigger id="loanType">
                    <SelectValue placeholder="Select loan type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PERSONAL">Personal Loan</SelectItem>
                    <SelectItem value="HOUSING">Housing Loan</SelectItem>
                    <SelectItem value="AUTO">Auto Loan</SelectItem>
                    <SelectItem value="BUSINESS">Business Loan</SelectItem>
                    <SelectItem value="EDUCATION">Education Loan</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="termMonths">Loan Term (months) *</Label>
                <Input
                  id="termMonths"
                  type="number"
                  value={formData.termMonths}
                  onChange={(e) => handleInputChange("termMonths", e.target.value)}
                  placeholder="60"
                  inputMode="numeric"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="monthlyIncome">Monthly Income (TND) *</Label>
                <Input
                  id="monthlyIncome"
                  type="number"
                  value={formData.monthlyIncome}
                  onChange={(e) => handleInputChange("monthlyIncome", e.target.value)}
                  placeholder="2500"
                  inputMode="numeric"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="purpose">Loan Purpose *</Label>
                <Input
                  id="purpose"
                  value={formData.purpose}
                  onChange={(e) => handleInputChange("purpose", e.target.value)}
                  placeholder="Home renovation, business expansion, etc."
                />
              </div>

              <Button onClick={handleNext} disabled={loading} className="w-full" size="lg">
                {loading ? "Creating..." : "Continue to Documents"}
              </Button>
            </CardContent>
          </Card>
        )}

        {step === "documents" && (
          <Card className="shadow-2xl animate-scale-in">
            <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-gray-800 dark:to-gray-900">
              <CardTitle className="text-2xl">Upload Documents</CardTitle>
              <CardDescription className="text-base">
                Upload all required documents for AI analysis
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 p-8">
              {REQUIRED_DOCUMENTS.map((doc, index) => {
                const uploadedFiles = documents[doc.type] || []
                const hasUploaded = uploadedFiles.length > 0

                return (
                  <div
                    key={doc.type}
                    className={`group hover-lift rounded-xl border-2 p-4 transition-all ${
                      hasUploaded
                        ? "border-green-300 bg-green-50/50 dark:border-green-700 dark:bg-green-950/20"
                        : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800"
                    }`}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                          hasUploaded
                            ? "bg-green-100 dark:bg-green-900/50"
                            : "bg-gray-100 dark:bg-gray-700"
                        }`}>
                          {hasUploaded ? (
                            <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400 success-animation" />
                          ) : (
                            <XCircle className="h-6 w-6 text-gray-400" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">{doc.name}</p>
                          {doc.required && !hasUploaded && (
                            <p className="text-sm text-red-600 dark:text-red-400">Required document</p>
                          )}
                          {hasUploaded && (
                            <p className="text-sm text-green-600 dark:text-green-400">{uploadedFiles[0].name}</p>
                          )}
                        </div>
                      </div>
                      <div>
                        <input
                          type="file"
                          id={doc.type}
                          className="hidden"
                          onChange={(e) => handleDocumentUpload(doc.type, e.target.files)}
                          accept=".pdf,.jpg,.jpeg,.png"
                        />
                        <Label
                          htmlFor={doc.type}
                          className={`button-modern cursor-pointer inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-all hover:scale-105 ${
                            hasUploaded
                              ? "bg-green-600 text-white hover:bg-green-700"
                              : "bg-blue-600 text-white hover:bg-blue-700"
                          }`}
                        >
                          <Upload className="h-4 w-4" />
                          {hasUploaded ? "Replace" : "Upload"}
                        </Label>
                      </div>
                    </div>
                  </div>
                )
              })}

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setStep("form")}
                  className="flex-1"
                  disabled={loading}
                >
                  Back
                </Button>
                <Button
                  onClick={handleStartDebate}
                  className="flex-1"
                  disabled={loading}
                  size="lg"
                >
                  {loading ? "Starting..." : "Start AI Review"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === "debate" && (
          <div className="space-y-6">
            {/* Enhanced Header with Live Status */}
            <div className="relative overflow-hidden rounded-2xl border-2 border-purple-200/50 bg-gradient-to-r from-purple-50 via-pink-50 to-blue-50 shadow-2xl animate-scale-in dark:from-purple-950 dark:via-pink-950 dark:to-blue-950">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400/10 via-pink-400/10 to-blue-400/10 animate-gradient"></div>
              <div className="relative p-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="flex h-16 w-16 animate-pulse-glow items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-xl">
                        <Bot className="h-8 w-8 text-white" />
                      </div>
                      <div className="absolute -bottom-1 -right-1 flex h-6 w-6 animate-bounce items-center justify-center rounded-full bg-green-500 shadow-lg">
                        <div className="h-2 w-2 rounded-full bg-white"></div>
                      </div>
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent dark:from-purple-400 dark:to-pink-400">
                        AI Committee Review
                      </h2>
                      <p className="mt-1 text-gray-600 dark:text-gray-400">
                        Real-time multi-agent analysis in progress
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-800 dark:bg-green-900/30 dark:text-green-400">
                      <div className="h-2 w-2 animate-pulse rounded-full bg-green-500"></div>
                      LIVE
                    </div>
                    <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      {debateMessages.length}/5 Agents
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Agent Progress Timeline */}
            <div className="relative overflow-hidden rounded-2xl border-2 border-gray-200/50 bg-white/80 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700/50 dark:bg-gray-900/80">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-50/50 via-purple-50/50 to-pink-50/50 dark:from-blue-950/50 dark:via-purple-950/50 dark:to-pink-950/50"></div>
              <div className="relative">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Agent Progress</h3>
                <div className="grid grid-cols-5 gap-3">
                  {[
                    { name: "Compliance", color: "gray", icon: ShieldCheck },
                    { name: "Advocate", color: "green", icon: Users },
                    { name: "Risk", color: "red", icon: TrendingUp },
                    { name: "Strategist", color: "purple", icon: Scale },
                    { name: "Officer", color: "blue", icon: CheckCircle },
                  ].map((agent, idx) => {
                    const isActive = debateMessages.findIndex(m => m.agentName.includes(agent.name)) >= 0
                    const isComplete = isActive && debateMessages.find(m => m.agentName.includes(agent.name))?.isComplete
                    const colorMap: any = {
                      gray: "from-gray-400 to-gray-500",
                      green: "from-green-400 to-emerald-500",
                      red: "from-red-400 to-rose-500",
                      purple: "from-purple-400 to-violet-500",
                      blue: "from-blue-400 to-indigo-500",
                    }
                    return (
                      <div key={idx} className="relative">
                        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold transition-all shadow-lg ${
                          isComplete
                            ? `bg-gradient-to-br ${colorMap[agent.color]} text-white scale-110`
                            : isActive
                            ? `bg-gradient-to-br ${colorMap[agent.color]} text-white animate-pulse-glow`
                            : "bg-gray-200 text-gray-400 dark:bg-gray-800 dark:text-gray-600"
                        }`}>
                          {isComplete ? (
                            <CheckCircle className="h-7 w-7 success-animation" />
                          ) : isActive ? (
                            <div className="flex h-7 w-7 items-center justify-center">
                              <agent.icon className="h-5 w-5 text-white animate-spin-slow" />
                            </div>
                          ) : (
                            <agent.icon className="h-6 w-6" />
                          )}
                        </div>
                        <div className={`mt-2 text-center text-xs font-medium ${
                          isActive ? "text-gray-900 dark:text-white" : "text-gray-500 dark:text-gray-500"
                        }`}>
                          {agent.name}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Loading State */}
            {debateMessages.length === 0 && loading && (
              <div className="relative overflow-hidden rounded-2xl border-2 border-blue-200/50 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-16 shadow-2xl dark:from-blue-950 dark:via-purple-950 dark:to-pink-950">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/5 via-purple-400/5 to-pink-400/5 animate-gradient"></div>
                <div className="relative text-center">
                  <div className="relative mb-8 inline-flex">
                    <div className="flex h-24 w-24 animate-spin-slow items-center justify-center rounded-full">
                      <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500"></div>
                      <div className="absolute inset-3 rounded-full border-4 border-transparent border-t-purple-500 animate-spin" style={{animationDirection: 'reverse'}}></div>
                      <div className="absolute inset-6 rounded-full border-4 border-transparent border-t-pink-500 animate-spin"></div>
                      <Bot className="h-10 w-10 text-blue-600" />
                    </div>
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
                      <div className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </div>
                  </div>
                  <h3 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white animate-pulse">
                    Initializing AI Agents...
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Loading compliance officer, risk models, and analysis tools
                  </p>
                </div>
              </div>
            )}

            {/* Enhanced Agent Message Cards */}
            {debateMessages.map((message, index) => (
              <div
                key={index}
                className="group relative animate-fade-in-up"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {/* Animated border glow effect */}
                <div className={`absolute -inset-0.5 rounded-2xl bg-gradient-to-r opacity-20 blur group-hover:opacity-40 transition-opacity ${getAgentGlowBorder(message.agentName)}`}></div>

                <div className="relative overflow-hidden rounded-2xl border-2 bg-white shadow-2xl backdrop-blur-sm dark:bg-gray-900">
                  {/* Agent Header */}
                  <div className={`border-b-2 bg-gradient-to-r p-6 ${getAgentGradient(message.agentName)}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`relative flex h-16 w-16 items-center justify-center rounded-2xl shadow-xl transition-all group-hover:scale-110 ${getAgentIconBg(message.agentName)}`}>
                          {getAgentIcon(message.agentName)}
                          {message.isComplete && (
                            <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-green-500 shadow-lg success-animation">
                              <CheckCircle className="h-4 w-4 text-white" />
                            </div>
                          )}
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                            {message.agentName}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {getAgentRole(message.agentName)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {message.isComplete ? (
                          <Badge className="gap-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600 shadow-lg">
                            <CheckCircle className="h-4 w-4" />
                            Complete
                          </Badge>
                        ) : (
                          <Badge className="gap-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg animate-pulse-glow">
                            <div className="h-2 w-2 animate-ping rounded-full bg-white"></div>
                            Analyzing
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Agent Content */}
                  <div className="p-6">
                    {!message.isComplete && (
                      <div className="mb-6 flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 p-4 dark:from-blue-950 dark:to-purple-950">
                        <div className="typing-indicator">
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>
                        <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                          Generating analysis...
                        </span>
                      </div>
                    )}

                    {/* Content with better formatting */}
                    <div className="prose prose-lg max-w-none dark:prose-invert">
                      {message.content.split("\n").map((line: string, i: number) => {
                        // Enhanced formatting for agent responses
                        const isHeader = line.includes(":") && line.length < 100 && !line.includes("because")
                        const isListItem = line.trim().startsWith("-") || line.trim().startsWith("•")
                        const isBold = line.includes("**") || line.includes("##")

                        return (
                          <p
                            key={i}
                            className={`mb-3 last:mb-0 leading-relaxed ${
                              isHeader ? "font-bold text-gray-900 dark:text-white" : ""
                            } ${isListItem ? "ml-4" : ""} ${
                              line.includes("⚠️") || line.includes("❌") ? "text-red-600 dark:text-red-400" : ""
                            } ${
                              line.includes("✅") || line.includes("✓") ? "text-green-600 dark:text-green-400" : ""
                            }`}
                          >
                            {line}
                          </p>
                        )
                      })}
                    </div>

                    {/* Enhanced Tool Output */}
                    {message.toolOutput && (
                      <div className="mt-8 overflow-hidden rounded-2xl border-2 border-blue-200/50 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 shadow-xl dark:border-blue-800/50 dark:from-blue-950 dark:via-purple-950 dark:to-pink-950">
                        <div className="border-b-2 border-blue-200/50 bg-gradient-to-r from-blue-100 to-purple-100 p-4 dark:border-blue-800/50 dark:from-blue-900 dark:to-purple-900">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 shadow-lg">
                              <Bot className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-900 dark:text-white">
                                Analysis Results & Metrics
                              </h4>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                Data-driven insights and calculations
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="p-6">
                          <div className="overflow-x-auto">
                            <pre className="rounded-xl bg-white/80 p-4 text-xs shadow-inner dark:bg-black/20">
                              <code className="font-mono leading-relaxed">
                                {JSON.stringify(message.toolOutput, null, 2)}
                              </code>
                            </pre>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Enhanced Final Verdict Card */}
            {debateMessages.length > 0 &&
              debateMessages[debateMessages.length - 1].finalVerdict && (
                <div className="relative animate-fade-in-up">
                  {/* Glowing border effect */}
                  <div className={`absolute -inset-1 rounded-3xl bg-gradient-to-r blur-xl opacity-30 ${
                    debateMessages[debateMessages.length - 1].agentName === "System"
                      ? "from-red-500 to-orange-500"
                      : debateMessages[debateMessages.length - 1].finalVerdict === "APPROVE"
                      ? "from-green-400 to-emerald-500"
                      : "from-yellow-400 to-orange-500"
                  }`}></div>

                  <div className={`relative overflow-hidden rounded-3xl border-4 shadow-2xl backdrop-blur-sm ${
                    debateMessages[debateMessages.length - 1].agentName === "System"
                      ? "border-red-500 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950"
                      : debateMessages[debateMessages.length - 1].finalVerdict === "APPROVE"
                      ? "border-green-500 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950"
                      : "border-yellow-500 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950 dark:to-orange-950"
                  }`}>
                    {/* Animated background pattern */}
                    <div className="absolute inset-0 opacity-10">
                      <div className={`absolute inset-0 animate-gradient ${
                        debateMessages[debateMessages.length - 1].agentName === "System"
                          ? "bg-gradient-to-r from-red-500 to-orange-500"
                          : debateMessages[debateMessages.length - 1].finalVerdict === "APPROVE"
                          ? "bg-gradient-to-r from-green-400 to-emerald-500"
                          : "bg-gradient-to-r from-yellow-400 to-orange-500"
                      }`}></div>
                    </div>

                    <div className="relative p-12 text-center">
                      {/* Icon with animation */}
                      <div className="mb-6 inline-flex">
                        <div className={`relative flex h-24 w-24 items-center justify-center rounded-full shadow-xl ${
                          debateMessages[debateMessages.length - 1].agentName === "System"
                            ? "bg-gradient-to-br from-red-500 to-orange-500 animate-pulse"
                            : debateMessages[debateMessages.length - 1].finalVerdict === "APPROVE"
                            ? "bg-gradient-to-br from-green-500 to-emerald-500 success-animation"
                            : "bg-gradient-to-br from-yellow-500 to-orange-500 animate-bounce"
                        }`}>
                          {debateMessages[debateMessages.length - 1].agentName === "System" ? (
                            <AlertCircle className="h-12 w-12 text-white" />
                          ) : debateMessages[debateMessages.length - 1].finalVerdict === "APPROVE" ? (
                            <CheckCircle className="h-12 w-12 text-white" />
                          ) : (
                            <AlertTriangle className="h-12 w-12 text-white" />
                          )}
                          {/* Ring effect */}
                          <div className={`absolute inset-0 animate-ping rounded-full opacity-20 ${
                            debateMessages[debateMessages.length - 1].agentName === "System"
                              ? "bg-red-500"
                              : debateMessages[debateMessages.length - 1].finalVerdict === "APPROVE"
                              ? "bg-green-500"
                              : "bg-yellow-500"
                          }`}></div>
                        </div>
                      </div>

                      {/* Title */}
                      <h3 className={`mb-4 text-4xl font-bold ${
                        debateMessages[debateMessages.length - 1].agentName === "System"
                          ? "text-red-900 dark:text-red-100"
                          : debateMessages[debateMessages.length - 1].finalVerdict === "APPROVE"
                          ? "text-green-900 dark:text-green-100"
                          : "text-yellow-900 dark:text-yellow-100"
                      }`}>
                        {debateMessages[debateMessages.length - 1].agentName === "System"
                          ? "Application Terminated"
                          : debateMessages[debateMessages.length - 1].finalVerdict === "APPROVE"
                          ? "🎉 Application Approved!"
                          : "📋 Review Complete"}
                      </h3>

                      {/* Verdict Badge */}
                      <Badge className={`mb-6 border-2 px-6 py-3 text-lg font-bold shadow-lg ${
                        debateMessages[debateMessages.length - 1].agentName === "System"
                          ? "bg-red-600 text-white border-red-700 hover:bg-red-700"
                          : debateMessages[debateMessages.length - 1].finalVerdict === "APPROVE"
                          ? "bg-green-600 text-white border-green-700 hover:bg-green-700"
                          : "bg-yellow-600 text-white border-yellow-700 hover:bg-yellow-700"
                      }`}>
                        {debateMessages[debateMessages.length - 1].agentName === "System"
                          ? "COMPLIANCE REJECTION"
                          : debateMessages[debateMessages.length - 1].finalVerdict}
                      </Badge>

                      {/* Description */}
                      <p className={`mx-auto mb-8 max-w-2xl text-lg ${
                        debateMessages[debateMessages.length - 1].agentName === "System"
                          ? "text-red-800 dark:text-red-200"
                          : debateMessages[debateMessages.length - 1].finalVerdict === "APPROVE"
                          ? "text-green-800 dark:text-green-200"
                          : "text-yellow-800 dark:text-yellow-200"
                      }`}>
                        {debateMessages[debateMessages.length - 1].agentName === "System"
                          ? "Your application was terminated due to compliance issues. The Compliance Officer has identified regulatory requirements that are not met."
                          : debateMessages[debateMessages.length - 1].finalVerdict === "APPROVE"
                          ? "Congratulations! Your loan application has been approved. Our team will contact you shortly with the next steps."
                          : "We've completed our review of your application. Our team will contact you shortly with the decision and any additional requirements."}
                      </p>

                      {/* Additional Info */}
                      <div className="mx-auto max-w-2xl rounded-2xl border-2 border-white/20 bg-white/40 p-6 shadow-xl backdrop-blur-sm dark:bg-black/20">
                        <div className="grid grid-cols-2 gap-4 text-left">
                          <div className="flex items-center gap-3">
                            <Bot className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-600 dark:text-gray-400">Agents Consulted</p>
                              <p className="text-lg font-bold text-gray-900 dark:text-white">
                                {debateMessages.length}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Scale className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-600 dark:text-gray-400">Review Type</p>
                              <p className="text-lg font-bold text-gray-900 dark:text-white">
                                Multi-Agent AI
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="mt-8">
                        <Button
                          onClick={() => router.push("/")}
                          size="lg"
                          className={`button-modern px-8 py-6 text-lg shadow-xl ${
                            debateMessages[debateMessages.length - 1].agentName === "System"
                              ? "bg-red-600 hover:bg-red-700"
                              : debateMessages[debateMessages.length - 1].finalVerdict === "APPROVE"
                              ? "bg-green-600 hover:bg-green-700"
                              : "bg-yellow-600 hover:bg-yellow-700"
                          }`}
                        >
                          <Home className="mr-2 h-5 w-5" />
                          Return to Home
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
          </div>
        )}
      </div>
    </div>
  )
}

function EnhancedStepIndicator({
  number,
  label,
  active,
  completed,
  icon
}: {
  number: number
  label: string
  active: boolean
  completed: boolean
  icon: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center">
      <div
        className={`relative flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold transition-all ${
          completed
            ? "bg-gradient-to-br from-green-500 to-emerald-500 text-white shadow-lg"
            : active
            ? "bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-lg animate-pulse-glow"
            : "bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
        }`}
      >
        {completed ? (
          <CheckCircle className="h-7 w-7 success-animation" />
        ) : active ? (
          <div className="flex h-7 w-7 items-center justify-center">
            {icon}
          </div>
        ) : (
          number
        )}
      </div>
      <span className={`mt-2 text-sm font-medium ${
        active ? "text-blue-600 dark:text-blue-400" : "text-gray-600 dark:text-gray-400"
      }`}>
        {label}
      </span>
    </div>
  )
}

// Helper functions for enhanced agent display
function getAgentGlowBorder(agentName: string) {
  if (agentName.includes("Compliance")) return "bg-gradient-to-r from-gray-400 to-gray-600"
  if (agentName.includes("Advocate")) return "bg-gradient-to-r from-green-400 to-emerald-600"
  if (agentName.includes("Risk")) return "bg-gradient-to-r from-red-400 to-rose-600"
  if (agentName.includes("Strategist")) return "bg-gradient-to-r from-purple-400 to-violet-600"
  if (agentName.includes("Officer")) return "bg-gradient-to-r from-blue-400 to-indigo-600"
  return "bg-gradient-to-r from-gray-400 to-gray-600"
}

function getAgentColor(agentName: string) {
  if (agentName.includes("Compliance")) return "border-gray-500"
  if (agentName.includes("Advocate")) return "border-green-500"
  if (agentName.includes("Risk")) return "border-red-500"
  if (agentName.includes("Strategist")) return "border-purple-500"
  if (agentName.includes("Officer")) return "border-blue-500"
  return "border-gray-300"
}

function getAgentColorHex(agentName: string) {
  if (agentName.includes("Compliance")) return "#6B7280"
  if (agentName.includes("Advocate")) return "#10B981"
  if (agentName.includes("Risk")) return "#EF4444"
  if (agentName.includes("Strategist")) return "#8B5CF6"
  if (agentName.includes("Officer")) return "#3B82F6"
  return "#9CA3AF"
}

function getAgentGradient(agentName: string) {
  if (agentName.includes("Compliance")) return "from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900"
  if (agentName.includes("Advocate")) return "from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20"
  if (agentName.includes("Risk")) return "from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20"
  if (agentName.includes("Strategist")) return "from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20"
  if (agentName.includes("Officer")) return "from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20"
  return "from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900"
}

function getAgentIconBg(agentName: string) {
  if (agentName.includes("Compliance")) return "bg-gradient-to-br from-gray-500 to-gray-600"
  if (agentName.includes("Advocate")) return "bg-gradient-to-br from-green-500 to-emerald-500"
  if (agentName.includes("Risk")) return "bg-gradient-to-br from-red-500 to-rose-500"
  if (agentName.includes("Strategist")) return "bg-gradient-to-br from-purple-500 to-violet-500"
  if (agentName.includes("Officer")) return "bg-gradient-to-br from-blue-500 to-indigo-500"
  return "bg-gradient-to-br from-gray-400 to-gray-500"
}

function getAgentIcon(agentName: string) {
  if (agentName.includes("Compliance")) return <ShieldCheck className="h-6 w-6 text-white" />
  if (agentName.includes("Advocate")) return <Users className="h-6 w-6 text-white" />
  if (agentName.includes("Risk")) return <TrendingUp className="h-6 w-6 text-white" />
  if (agentName.includes("Strategist")) return <Scale className="h-6 w-6 text-white" />
  if (agentName.includes("Officer")) return <CheckCircle className="h-6 w-6 text-white" />
  return <Bot className="h-6 w-6 text-white" />
}

function getAgentRole(agentName: string) {
  if (agentName.includes("Compliance")) return "Regulatory & Document Verification"
  if (agentName.includes("Advocate")) return "Customer Advocacy & Affordability"
  if (agentName.includes("Risk")) return "Risk Assessment & Credit Analysis"
  if (agentName.includes("Strategist")) return "Product Strategy & Business Fit"
  if (agentName.includes("Officer")) return "Final Decision & Loan Approval"
  return "AI Agent"
}
