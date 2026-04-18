"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calculator, TrendingUp, TrendingDown, Info } from "lucide-react"

interface FICOInputs {
  paymentHistory: number // 0-100, 35% weight
  employmentScore: number // 0-100, 25% weight
  assetsScore: number // 0-100, 20% weight
  utilizationRate: number // 0-100, 10% weight
  creditHistoryYears: number // 0-30+, 10% weight
}

interface FICOResult {
  paymentHistory: number
  employment: number
  assets: number
  utilization: number
  history: number
  total: number
  rating: string
  color: string
}

export default function CreditScoreCalculatorPage() {
  const [inputs, setInputs] = useState<FICOInputs>({
    paymentHistory: 80,
    employmentScore: 70,
    assetsScore: 60,
    utilizationRate: 30,
    creditHistoryYears: 5,
  })

  const [result, setResult] = useState<FICOResult | null>(null)

  const calculateFICO = () => {
    // Payment History: 35% (0-35 points)
    const paymentHistory = Math.round((inputs.paymentHistory / 100) * 35)

    // Employment Stability: 25% (0-25 points)
    const employment = Math.round((inputs.employmentScore / 100) * 25)

    // Assets & Net Worth: 20% (0-20 points)
    const assets = Math.round((inputs.assetsScore / 100) * 20)

    // Credit Utilization: 10% (0-10 points) - Lower is better
    const utilizationScore = Math.max(0, 100 - inputs.utilizationRate)
    const utilization = Math.round((utilizationScore / 100) * 10)

    // Credit History: 10% (0-10 points)
    const historyScore = Math.min(inputs.creditHistoryYears / 30, 1)
    const history = Math.round(historyScore * 10)

    const total = paymentHistory + employment + assets + utilization + history

    // Convert to 300-850 scale
    const ficoScore = Math.round(300 + (total / 85) * 550)

    let rating = "Very Poor"
    let color = "text-red-600"

    if (ficoScore >= 750) {
      rating = "Excellent"
      color = "text-green-600"
    } else if (ficoScore >= 700) {
      rating = "Good"
      color = "text-blue-600"
    } else if (ficoScore >= 650) {
      rating = "Fair"
      color = "text-yellow-600"
    } else if (ficoScore >= 600) {
      rating = "Poor"
      color = "text-orange-600"
    }

    setResult({
      paymentHistory,
      employment,
      assets,
      utilization,
      history,
      total: ficoScore,
      rating,
      color,
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">FICO Credit Score Calculator</h1>
        <p className="text-muted-foreground">
          Calculate credit scores using the Tunisian FICO model
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input Form */}
        <Card>
          <CardHeader>
            <CardTitle>Score Factors</CardTitle>
            <CardDescription>
              Adjust the factors to calculate the credit score
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="paymentHistory">Payment History (35%)</Label>
                <span className="text-sm text-muted-foreground">
                  {inputs.paymentHistory}%
                </span>
              </div>
              <Input
                id="paymentHistory"
                type="range"
                min="0"
                max="100"
                value={inputs.paymentHistory}
                onChange={(e) =>
                  setInputs({ ...inputs, paymentHistory: parseInt(e.target.value) })
                }
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Past payment performance, defaults, delinquencies
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="employmentScore">Employment Stability (25%)</Label>
                <span className="text-sm text-muted-foreground">
                  {inputs.employmentScore}%
                </span>
              </div>
              <Input
                id="employmentScore"
                type="range"
                min="0"
                max="100"
                value={inputs.employmentScore}
                onChange={(e) =>
                  setInputs({ ...inputs, employmentScore: parseInt(e.target.value) })
                }
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Job tenure, industry stability, income consistency
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="assetsScore">Assets & Net Worth (20%)</Label>
                <span className="text-sm text-muted-foreground">
                  {inputs.assetsScore}%
                </span>
              </div>
              <Input
                id="assetsScore"
                type="range"
                min="0"
                max="100"
                value={inputs.assetsScore}
                onChange={(e) =>
                  setInputs({ ...inputs, assetsScore: parseInt(e.target.value) })
                }
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Property ownership, savings, investments, total assets
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="utilizationRate">Credit Utilization (10%)</Label>
                <span className="text-sm text-muted-foreground">
                  {inputs.utilizationRate}%
                </span>
              </div>
              <Input
                id="utilizationRate"
                type="range"
                min="0"
                max="100"
                value={inputs.utilizationRate}
                onChange={(e) =>
                  setInputs({ ...inputs, utilizationRate: parseInt(e.target.value) })
                }
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Current credit usage (lower is better)
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="creditHistoryYears">Credit History (10%)</Label>
                <span className="text-sm text-muted-foreground">
                  {inputs.creditHistoryYears} years
                </span>
              </div>
              <Input
                id="creditHistoryYears"
                type="range"
                min="0"
                max="30"
                value={inputs.creditHistoryYears}
                onChange={(e) =>
                  setInputs({ ...inputs, creditHistoryYears: parseInt(e.target.value) })
                }
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Length of credit history
              </p>
            </div>

            <Button onClick={calculateFICO} className="w-full" size="lg">
              <Calculator className="mr-2 h-4 w-4" />
              Calculate Score
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="space-y-6">
          {result ? (
            <>
              {/* Score Display */}
              <Card className="border-2">
                <CardHeader className="text-center">
                  <CardTitle className="text-lg">Credit Score</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <div className={`text-6xl font-bold ${result.color}`}>
                    {result.total}
                  </div>
                  <Badge className="mt-4" variant="outline">
                    {result.rating}
                  </Badge>
                  <div className="mt-4 text-sm text-muted-foreground">
                    Scale: 300-850
                  </div>
                </CardContent>
              </Card>

              {/* Score Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>Score Breakdown</CardTitle>
                  <CardDescription>
                    How each factor contributes to the total score
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ScoreItem
                    label="Payment History"
                    value={result.paymentHistory}
                    max={35}
                    color="bg-blue-500"
                  />
                  <ScoreItem
                    label="Employment Stability"
                    value={result.employment}
                    max={25}
                    color="bg-green-500"
                  />
                  <ScoreItem
                    label="Assets & Net Worth"
                    value={result.assets}
                    max={20}
                    color="bg-purple-500"
                  />
                  <ScoreItem
                    label="Credit Utilization"
                    value={result.utilization}
                    max={10}
                    color="bg-orange-500"
                  />
                  <ScoreItem
                    label="Credit History"
                    value={result.history}
                    max={10}
                    color="bg-pink-500"
                  />
                </CardContent>
              </Card>

              {/* Rating Guide */}
              <Card>
                <CardHeader>
                  <CardTitle>Rating Guide</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <RatingGuide score="750-850" rating="Excellent" color="text-green-600" />
                  <RatingGuide score="700-749" rating="Good" color="text-blue-600" />
                  <RatingGuide score="650-699" rating="Fair" color="text-yellow-600" />
                  <RatingGuide score="600-649" rating="Poor" color="text-orange-600" />
                  <RatingGuide score="300-599" rating="Very Poor" color="text-red-600" />
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="flex items-center justify-center p-12">
              <div className="text-center text-muted-foreground">
                <Calculator className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p>Adjust the factors and click "Calculate Score"</p>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Information Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            Tunisian FICO Model
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p>
            This credit scoring model is specifically designed for the Tunisian market,
            taking into account local economic factors and banking practices.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-semibold mb-2">Key Factors:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Payment History (35%) - Most important</li>
                <li>• Employment Stability (25%) - Job tenure matters</li>
                <li>• Assets & Net Worth (20%) - Property & savings</li>
                <li>• Credit Utilization (10%) - Keep it low</li>
                <li>• Credit History (10%) - Longer is better</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Tips to Improve:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Always pay on time</li>
                <li>• Maintain stable employment</li>
                <li>• Build assets and savings</li>
                <li>• Keep credit utilization below 30%</li>
                <li>• Maintain long credit relationships</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ScoreItem({
  label,
  value,
  max,
  color,
}: {
  label: string
  value: number
  max: number
  color: string
}) {
  const percentage = (value / max) * 100

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">
          {value}/{max} points
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
        <div
          className={`h-full ${color} transition-all`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

function RatingGuide({
  score,
  rating,
  color,
}: {
  score: string
  rating: string
  color: string
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{score}</span>
      <span className={color + " font-medium"}>{rating}</span>
    </div>
  )
}
