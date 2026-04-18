"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Settings, ShieldCheck, Users, TrendingUp, Scale, CheckCircle } from "lucide-react"

interface AgentConfig {
  id: string
  agentName: string
  parameters: Record<string, any>
  enabled: boolean
}

const AGENT_INFO = {
  "Compliance Officer": {
    icon: ShieldCheck,
    color: "text-gray-700",
    bgColor: "bg-gray-100",
    description: "KYC/AML verification and BCT regulatory compliance",
  },
  "Customer Advocate": {
    icon: Users,
    color: "text-green-700",
    bgColor: "bg-green-100",
    description: "Affordability analysis and customer advocacy",
  },
  "Risk Manager": {
    icon: TrendingUp,
    color: "text-red-700",
    bgColor: "bg-red-100",
    description: "FICO scoring and risk assessment",
  },
  "Product Strategist": {
    icon: Scale,
    color: "text-purple-700",
    bgColor: "bg-purple-100",
    description: "Product fit and revenue optimization",
  },
  "Loan Officer": {
    icon: CheckCircle,
    color: "text-blue-700",
    bgColor: "bg-blue-100",
    description: "Final decision synthesis and verdict",
  },
}

export default function AgentsConfigurationPage() {
  const [configs, setConfigs] = useState<AgentConfig[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchConfigs()
  }, [])

  async function fetchConfigs() {
    try {
      const response = await fetch("/api/agents")
      if (response.ok) {
        const data = await response.json()
        setConfigs(data)
      }
    } catch (error) {
      toast.error("Failed to load agent configurations")
    } finally {
      setLoading(false)
    }
  }

  async function saveConfig(agentName: string, config: Partial<AgentConfig>) {
    setSaving(true)
    try {
      const response = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentName, ...config }),
      })

      if (response.ok) {
        toast.success(`Configuration saved for ${agentName}`)
        fetchConfigs()
      } else {
        toast.error("Failed to save configuration")
      }
    } catch (error) {
      toast.error("An error occurred")
    } finally {
      setSaving(false)
    }
  }

  function updateParameter(agentName: string, key: string, value: any) {
    setConfigs((prev) =>
      prev.map((config) =>
        config.agentName === agentName
          ? { ...config, parameters: { ...config.parameters, [key]: value } }
          : config
      )
    )
  }

  function toggleEnabled(agentName: string) {
    setConfigs((prev) =>
      prev.map((config) =>
        config.agentName === agentName
          ? { ...config, enabled: !config.enabled }
          : config
      )
    )

    const config = configs.find((c) => c.agentName === agentName)
    if (config) {
      saveConfig(agentName, { enabled: !config.enabled })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-center text-muted-foreground">Loading configurations...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Agent Configuration</h1>
        <p className="text-muted-foreground">
          Customize AI agent parameters for loan analysis
        </p>
      </div>

      <div className="grid gap-6">
        {configs.map((config) => {
          const info = AGENT_INFO[config.agentName as keyof typeof AGENT_INFO]
          const Icon = info?.icon || Settings

          return (
            <Card key={config.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-full ${info?.bgColor}`}>
                      <Icon className={`h-6 w-6 ${info?.color}`} />
                    </div>
                    <div>
                      <CardTitle>{config.agentName}</CardTitle>
                      <CardDescription>{info?.description}</CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant={config.enabled ? "default" : "secondary"}>
                      {config.enabled ? "Active" : "Disabled"}
                    </Badge>
                    <Switch
                      checked={config.enabled}
                      onCheckedChange={() => toggleEnabled(config.agentName)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <AgentParametersForm
                  config={config}
                  onUpdate={(key, value) => updateParameter(config.agentName, key, value)}
                  onSave={() => saveConfig(config.agentName, config)}
                  saving={saving}
                />
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function AgentParametersForm({
  config,
  onUpdate,
  onSave,
  saving,
}: {
  config: AgentConfig
  onUpdate: (key: string, value: any) => void
  onSave: () => void
  saving: boolean
}) {
  const renderParameterFields = () => {
    switch (config.agentName) {
      case "Compliance Officer":
        return (
          <>
            <ParameterField
              label="Risk Tolerance"
              value={config.parameters.riskTolerance || "medium"}
              options={["low", "medium", "high"]}
              onChange={(value) => onUpdate("riskTolerance", value)}
            />
            <ParameterField
              label="KYC Strictness"
              value={config.parameters.kycStrictness || "high"}
              options={["low", "medium", "high"]}
              onChange={(value) => onUpdate("kycStrictness", value)}
            />
            <ParameterField
              label="BCT Compliance"
              value={config.parameters.bctCompliance || "strict"}
              options={["strict", "moderate", "flexible"]}
              onChange={(value) => onUpdate("bctCompliance", value)}
            />
          </>
        )

      case "Customer Advocate":
        return (
          <>
            <ParameterField
              label="Risk Tolerance"
              value={config.parameters.riskTolerance || "medium"}
              options={["low", "medium", "high"]}
              onChange={(value) => onUpdate("riskTolerance", value)}
            />
            <ParameterField
              label="Underserved Focus"
              value={config.parameters.underservedFocus || "high"}
              options={["low", "medium", "high"]}
              onChange={(value) => onUpdate("underservedFocus", value)}
            />
            <div className="space-y-2">
              <Label>DTI Threshold (%)</Label>
              <Input
                type="number"
                value={config.parameters.dtiThreshold || 43}
                onChange={(e) => onUpdate("dtiThreshold", parseFloat(e.target.value))}
                min={0}
                max={100}
              />
            </div>
          </>
        )

      case "Risk Manager":
        return (
          <>
            <ParameterField
              label="Risk Tolerance"
              value={config.parameters.riskTolerance || "low"}
              options={["low", "medium", "high"]}
              onChange={(value) => onUpdate("riskTolerance", value)}
            />
            <div className="space-y-2">
              <Label>Minimum Credit Score</Label>
              <Input
                type="number"
                value={config.parameters.minCreditScore || 650}
                onChange={(e) => onUpdate("minCreditScore", parseInt(e.target.value))}
                min={300}
                max={850}
              />
            </div>
            <div className="space-y-2">
              <Label>Maximum DTI (%)</Label>
              <Input
                type="number"
                value={config.parameters.maxDTI || 43}
                onChange={(e) => onUpdate("maxDTI", parseFloat(e.target.value))}
                min={0}
                max={100}
              />
            </div>
          </>
        )

      case "Product Strategist":
        return (
          <>
            <ParameterField
              label="Risk Tolerance"
              value={config.parameters.riskTolerance || "medium"}
              options={["low", "medium", "high"]}
              onChange={(value) => onUpdate("riskTolerance", value)}
            />
            <ParameterField
              label="Cross-Sell Focus"
              value={config.parameters.crossSellFocus || "high"}
              options={["low", "medium", "high"]}
              onChange={(value) => onUpdate("crossSellFocus", value)}
            />
            <ParameterField
              label="Revenue Priority"
              value={config.parameters.revenuePriority || "medium"}
              options={["low", "medium", "high"]}
              onChange={(value) => onUpdate("revenuePriority", value)}
            />
          </>
        )

      case "Loan Officer":
        return (
          <>
            <ParameterField
              label="Decision Authority"
              value={config.parameters.decisionAuthority || "full"}
              options={["limited", "full"]}
              onChange={(value) => onUpdate("decisionAuthority", value)}
            />
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label>Allow Compliance Override</Label>
                <p className="text-xs text-muted-foreground">
                  Permit override of compliance recommendations
                </p>
              </div>
              <Switch
                checked={config.parameters.complianceOverride || false}
                onCheckedChange={(value) => onUpdate("complianceOverride", value)}
              />
            </div>
          </>
        )

      default:
        return null
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{renderParameterFields()}</div>
      <div className="flex justify-end">
        <Button onClick={onSave} disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  )
}

function ParameterField({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex gap-2">
        {options.map((option) => (
          <Button
            key={option}
            variant={value === option ? "default" : "outline"}
            size="sm"
            onClick={() => onChange(option)}
            className="flex-1"
          >
            {option.charAt(0).toUpperCase() + option.slice(1)}
          </Button>
        ))}
      </div>
    </div>
  )
}
