"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Upload, FileText, CheckCircle, Clock, AlertCircle, Search, Trash2 } from "lucide-react"

interface PolicyDocument {
  id: string
  name: string
  type: string
  filePath: string
  vectorized: boolean
  createdAt: string
}

export default function PoliciesManagementPage() {
  const [documents, setDocuments] = useState<PolicyDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    fetchDocuments()
  }, [])

  async function fetchDocuments() {
    try {
      const response = await fetch("/api/policies")
      if (response.ok) {
        const data = await response.json()
        setDocuments(data)
      }
    } catch (error) {
      toast.error("Failed to load policy documents")
    } finally {
      setLoading(false)
    }
  }

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.name.endsWith(".pdf")) {
      toast.error("Only PDF files are supported")
      return
    }

    setUploading(true)
    const formData = new FormData()
    formData.append("file", file)
    formData.append("name", file.name)
    formData.append("type", "GENERAL_POLICY")

    try {
      const response = await fetch("/api/policies/upload", {
        method: "POST",
        body: formData,
      })

      if (response.ok) {
        toast.success("Policy document uploaded and vectorized successfully")
        fetchDocuments()
      } else {
        toast.error("Failed to upload document")
      }
    } catch (error) {
      toast.error("An error occurred")
    } finally {
      setUploading(false)
      // Reset input
      event.target.value = ""
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return

    try {
      const response = await fetch(`/api/policies/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast.success("Document deleted successfully")
        fetchDocuments()
      } else {
        toast.error("Failed to delete document")
      }
    } catch (error) {
      toast.error("An error occurred")
    }
  }

  const filteredDocuments = documents.filter((doc) =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.type.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Policy Management</h1>
        <p className="text-muted-foreground">
          Upload and manage bank policy documents with AI-powered search
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Upload Card */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Upload Document</CardTitle>
            <CardDescription>
              Upload PDF policy documents for AI analysis
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="policy-upload">Policy Document (PDF)</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="policy-upload"
                  type="file"
                  accept=".pdf"
                  onChange={handleUpload}
                  disabled={uploading}
                  className="flex-1"
                />
                <Button size="icon" disabled={uploading}>
                  <Upload className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
              <h4 className="mb-2 font-semibold text-blue-900 dark:text-blue-100">
                Supported Document Types:
              </h4>
              <ul className="space-y-1 text-sm text-blue-800 dark:text-blue-200">
                <li>• BCT Regulations</li>
                <li>• Credit Policies</li>
                <li>• Risk Management Guidelines</li>
                <li>• Compliance Manuals</li>
                <li>• Operational Procedures</li>
              </ul>
            </div>

            <div className="rounded-lg border p-4">
              <h4 className="mb-2 font-semibold">Vectorization Status</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span>Total Documents</span>
                  <span className="font-medium">{documents.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Vectorized</span>
                  <span className="font-medium text-green-600">
                    {documents.filter((d) => d.vectorized).length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Pending</span>
                  <span className="font-medium text-yellow-600">
                    {documents.filter((d) => !d.vectorized).length}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Documents List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Policy Documents</CardTitle>
                <CardDescription>
                  AI-powered search across all policy documents
                </CardDescription>
              </div>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search documents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="text-center text-muted-foreground">Loading documents...</div>
              </div>
            ) : filteredDocuments.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {searchQuery ? "No documents match your search" : "No policy documents uploaded yet"}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between rounded-lg border p-4 hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
                        <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="font-medium">{doc.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {doc.type} • Uploaded {new Date(doc.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {doc.vectorized ? (
                        <Badge variant="default" className="gap-1">
                          <CheckCircle className="h-3 w-3" />
                          Vectorized
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1">
                          <Clock className="h-3 w-3" />
                          Pending
                        </Badge>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(doc.id, doc.name)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Information Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            FAISS Vector Search
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p>
            Policy documents are automatically processed and vectorized using FAISS (Facebook AI Similarity Search).
            This enables AI agents to search and retrieve relevant policy information during loan analysis.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-semibold mb-2">How It Works:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Upload PDF policy documents</li>
                <li>• Text is extracted and processed</li>
                <li>• Content is vectorized using FAISS</li>
                <li>• AI agents can search and retrieve policies</li>
                <li>• Enables regulatory compliance checks</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Benefits:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Fast semantic search across policies</li>
                <li>• AI agents can cite specific regulations</li>
                <li>• Automated compliance verification</li>
                <li>• Reduced manual research time</li>
                <li>• Consistent policy application</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
