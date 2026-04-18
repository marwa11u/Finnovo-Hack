"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, Eye } from "lucide-react"
import { LoanApplication, LoanStatus } from "@prisma/client"

interface LoanWithDetails extends LoanApplication {
  _count?: {
    documents: number
  }
}

export default function LoansPage() {
  const [loans, setLoans] = useState<LoanWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  useEffect(() => {
    fetchLoans()
  }, [])

  async function fetchLoans() {
    try {
      const response = await fetch("/api/loans")
      if (response.ok) {
        const data = await response.json()
        setLoans(data)
      }
    } catch (error) {
      console.error("Failed to fetch loans:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
    }).format(amount)
  }

  const getStatusColor = (status: LoanStatus) => {
    switch (status) {
      case "APPROVED":
        return "default"
      case "REJECTED":
        return "destructive"
      case "PENDING":
        return "secondary"
      case "UNDER_REVIEW":
        return "outline"
      default:
        return "secondary"
    }
  }

  const filteredLoans = loans.filter((loan) => {
    const matchesSearch =
      loan.applicantName.toLowerCase().includes(search.toLowerCase()) ||
      loan.cin.includes(search) ||
      loan.email.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === "all" || loan.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Loan Applications</h1>
          <p className="text-muted-foreground">
            Manage and review all loan applications
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/loans/new">
            <Plus className="mr-2 h-4 w-4" />
            New Application
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter & Search</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by name, CIN, or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">
              Loading applications...
            </div>
          ) : filteredLoans.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No applications found
            </div>
          ) : (
            <div className="divide-y">
              {filteredLoans.map((loan) => (
                <div
                  key={loan.id}
                  className="flex items-center justify-between p-4 hover:bg-muted/50"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{loan.applicantName}</p>
                    <p className="text-sm text-muted-foreground">
                      CIN: {loan.cin} • {loan.loanType.toLowerCase()} •{" "}
                      {formatCurrency(loan.loanAmount)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant={getStatusColor(loan.status)}>
                      {loan.status.replace("_", " ")}
                    </Badge>
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/dashboard/loans/${loan.id}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        View
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
