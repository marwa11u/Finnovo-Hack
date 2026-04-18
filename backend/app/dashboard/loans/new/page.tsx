"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ArrowLeft, ArrowRight, Upload, CheckCircle, XCircle, AlertCircle } from "lucide-react"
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
  creditScore: string
  dtiRatio: string
  totalAssets: string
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

export default function NewLoanApplicationPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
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
    creditScore: "",
    dtiRatio: "",
    totalAssets: "",
  })

  const [documents, setDocuments] = useState<Record<string, File[]>>({})
  const [loanId, setLoanId] = useState<string | null>(null)

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const validateStep1 = () => {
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
        toast.error(`Please fill in all required fields`)
        return false
      }
    }

    if (!/^\d{8}$/.test(formData.cin)) {
      toast.error("CIN must be exactly 8 digits")
      return false
    }

    if (!/^\+?\d{8,15}$/.test(formData.phone.replace(/\s/g, ""))) {
      toast.error("Please enter a valid phone number")
      return false
    }

    return true
  }

  const handleNext = async () => {
    if (!validateStep1()) return

    setLoading(true)
    try {
      const response = await fetch("/api/loans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const loan = await response.json()
        setLoanId(loan.id)
        setStep(2)
        toast.success("Application created successfully")
      } else {
        toast.error("Failed to create application")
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

  const handleSubmit = async () => {
    const uploadedCount = Object.keys(documents).length
    const requiredCount = REQUIRED_DOCUMENTS.filter((d) => d.required).length

    if (uploadedCount < requiredCount) {
      toast.error(`Please upload all required documents (${uploadedCount}/${requiredCount} uploaded)`)
      return
    }

    toast.success("Application submitted successfully")
    router.push("/dashboard/loans")
  }

  const getDocumentStatus = (docType: string) => {
    const docs = documents[docType]
    if (!docs || docs.length === 0) return "missing"
    return "uploaded"
  }

  const DocumentStatusIcon = ({ status }: { status: string }) => {
    switch (status) {
      case "uploaded":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "missing":
        return <XCircle className="h-5 w-5 text-gray-400" />
      default:
        return <AlertCircle className="h-5 w-5 text-yellow-600" />
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Loan Application</h1>
          <p className="text-muted-foreground">
            Step {step} of 2: {step === 1 ? "Applicant Information" : "Document Upload"}
          </p>
        </div>
      </div>

      {step === 1 ? (
        <Card>
          <CardHeader>
            <CardTitle>Applicant Information</CardTitle>
            <CardDescription>
              Enter the applicant's personal and financial details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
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
                  maxLength={8}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  placeholder="+216 XX XXX XXX"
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
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="purpose">Loan Purpose *</Label>
                <Input
                  id="purpose"
                  value={formData.purpose}
                  onChange={(e) => handleInputChange("purpose", e.target.value)}
                  placeholder="Home renovation, business expansion, etc."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="creditScore">Credit Score (optional)</Label>
                <Input
                  id="creditScore"
                  type="number"
                  value={formData.creditScore}
                  onChange={(e) => handleInputChange("creditScore", e.target.value)}
                  placeholder="700"
                  min={300}
                  max={850}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dtiRatio">DTI Ratio % (optional)</Label>
                <Input
                  id="dtiRatio"
                  type="number"
                  value={formData.dtiRatio}
                  onChange={(e) => handleInputChange("dtiRatio", e.target.value)}
                  placeholder="35"
                  min={0}
                  max={100}
                  step={0.1}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="totalAssets">Total Assets (TND) (optional)</Label>
                <Input
                  id="totalAssets"
                  type="number"
                  value={formData.totalAssets}
                  onChange={(e) => handleInputChange("totalAssets", e.target.value)}
                  placeholder="50000"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button onClick={handleNext} disabled={loading} size="lg">
                {loading ? "Creating..." : "Next Step"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Document Upload</CardTitle>
            <CardDescription>
              Upload all required documents for the loan application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              {REQUIRED_DOCUMENTS.map((doc) => {
                const status = getDocumentStatus(doc.type)
                const uploadedFiles = documents[doc.type] || []

                return (
                  <div
                    key={doc.type}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex items-center gap-4">
                      <DocumentStatusIcon status={status} />
                      <div>
                        <p className="font-medium">{doc.name}</p>
                        {doc.required && (
                          <p className="text-sm text-muted-foreground">Required</p>
                        )}
                        {uploadedFiles.length > 0 && (
                          <p className="text-sm text-green-600">
                            {uploadedFiles.map((f) => f.name).join(", ")}
                          </p>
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
                        className="cursor-pointer inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                      >
                        <Upload className="h-4 w-4" />
                        {uploadedFiles.length > 0 ? "Replace" : "Upload"}
                      </Label>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                disabled={loading}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Previous
              </Button>
              <Button onClick={handleSubmit} disabled={loading} size="lg">
                {loading ? "Submitting..." : "Submit Application"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
