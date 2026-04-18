import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Scale,
  Users,
  ShieldCheck,
  TrendingUp,
  Clock,
  CheckCircle,
  Bot,
  ArrowRight,
  Zap,
  Globe,
  Lock,
  Sparkles
} from "lucide-react"

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950 px-6 py-32">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-96 w-96 animate-float rounded-full bg-blue-400/10 dark:bg-blue-600/10"></div>
          <div className="absolute -bottom-40 -left-40 h-96 w-96 animate-float rounded-full bg-purple-400/10 dark:bg-purple-600/10" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-1/2 left-1/2 h-64 w-64 animate-pulse-glow -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-300/5 dark:bg-blue-700/5"></div>
        </div>

        <div className="container relative mx-auto">
          <div className="mx-auto max-w-5xl text-center">
            {/* Badge */}
            <div className="mb-8 inline-flex animate-fade-in-down items-center gap-2 rounded-full bg-white/80 px-6 py-3 text-sm font-semibold shadow-lg hover-glow backdrop-blur-sm dark:bg-gray-800/80">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-purple-500">
                <Sparkles className="h-3 w-3 text-white" />
              </div>
              <span className="gradient-text-blue">AI-Powered Loan Committee Platform</span>
              <Zap className="h-4 w-4 text-yellow-500 animate-pulse" />
            </div>

            {/* Main heading */}
            <h1 className="mb-6 animate-fade-in-up text-6xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-7xl" style={{animationDelay: '0.2s'}}>
              <span className="gradient-text-blue">BFF Bank</span> for Tunisian Banks
            </h1>

            <p className="mb-10 animate-fade-in-up text-xl text-gray-600 dark:text-gray-300" style={{animationDelay: '0.4s'}}>
              Revolutionize loan decisions with <span className="font-semibold text-blue-600">5 specialized AI agents</span> analyzing applications in real-time.
              Built specifically for Tunisia with <span className="font-semibold">BCT regulations</span>, <span className="font-semibold">CIN verification</span>, and <span className="font-semibold">TND currency</span>.
            </p>

            {/* CTA Buttons */}
            <div className="animate-fade-in-up mb-16 flex flex-col gap-4 sm:flex-row sm:justify-center" style={{animationDelay: '0.6s'}}>
              <Button size="lg" className="button-modern hover-glow text-base" asChild>
                <Link href="/apply">
                  <Bot className="mr-2 h-5 w-5" />
                  Apply for a Loan
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="button-modern text-base" asChild>
                <Link href="/dashboard">
                  <Scale className="mr-2 h-5 w-5" />
                  Dashboard Demo
                </Link>
              </Button>
            </div>

            {/* Animated Stats */}
            <div className="animate-fade-in-up grid grid-cols-3 gap-8" style={{animationDelay: '0.8s'}}>
              <StatCard value="28s" label="Average Decision Time" color="blue" delay={0} />
              <StatCard value="5" label="Specialized AI Agents" color="purple" delay={100} />
              <StatCard value="100%" label="BCT Compliant" color="indigo" delay={200} />
            </div>
          </div>
        </div>
      </section>

      {/* Agent Showcase */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white to-gray-50 px-6 py-32 dark:from-gray-900 dark:to-gray-950">
        <div className="container mx-auto">
          <div className="mb-16 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-900 dark:bg-blue-900 dark:text-blue-100">
              <Bot className="h-4 w-4" />
              AI Committee
            </div>
            <h2 className="mb-4 text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
              Meet Our <span className="gradient-text-blue">AI Loan Committee</span>
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-gray-600 dark:text-gray-400">
              Five specialized agents working together in real-time to make informed lending decisions
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <EnhancedAgentCard
              name="Compliance Officer"
              color="gray"
              icon={ShieldCheck}
              description="Verifies KYC/AML compliance, validates documents, and ensures BCT regulatory adherence."
              index={0}
            />
            <EnhancedAgentCard
              name="Customer Advocate"
              color="green"
              icon={Users}
              description="Analyzes affordability, advocates for underserved segments, and ensures fair access to credit."
              index={1}
            />
            <EnhancedAgentCard
              name="Risk Manager"
              color="red"
              icon={TrendingUp}
              description="Calculates FICO scores, assesses PD/LGD models, and checks Centrale des Chèques."
              index={2}
            />
            <EnhancedAgentCard
              name="Product Strategist"
              color="purple"
              icon={Scale}
              description="Evaluates product fit, identifies cross-selling opportunities, and assesses revenue potential."
              index={3}
            />
            <EnhancedAgentCard
              name="Loan Officer"
              color="blue"
              icon={CheckCircle}
              description="Synthesizes all inputs and makes the final lending decision with clear rationale."
              index={4}
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 px-6 py-32 dark:from-gray-950 dark:via-blue-950 dark:to-indigo-950">
        <div className="container mx-auto">
          <div className="mb-16 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-900 dark:bg-indigo-900 dark:text-indigo-100">
              <Globe className="h-4 w-4" />
              Tunisian Market
            </div>
            <h2 className="mb-4 text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
              Built for <span className="gradient-text">Tunisian Banks</span>
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-gray-600 dark:text-gray-400">
              Localized features and full compliance with Tunisian banking regulations
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <EnhancedFeatureCard
              icon={Scale}
              title="BCT Compliant"
              description="Full compliance with Banque Centrale de Tunisie regulations and banking standards."
              color="blue"
              index={0}
            />
            <EnhancedFeatureCard
              icon={ShieldCheck}
              title="CIN Verification"
              description="Carte d'Identité Nationale validation with 8-digit format and name matching."
              color="green"
              index={1}
            />
            <EnhancedFeatureCard
              icon={Clock}
              title="Centrale des Chèques"
              description="Integration with Tunisia's central check system for payment history verification."
              color="purple"
              index={2}
            />
            <EnhancedFeatureCard
              icon={TrendingUp}
              title="FICO Scoring"
              description="Tunisian-specific credit scoring with Payment History, Employment, Assets, and more."
              color="red"
              index={3}
            />
            <EnhancedFeatureCard
              icon={Users}
              title="Multi-Language"
              description="Support for French and Arabic with localized document templates."
              color="indigo"
              index={4}
            />
            <EnhancedFeatureCard
              icon={Zap}
              title="Real-Time Decisions"
              description="AI-powered analysis delivers loan decisions in under 30 seconds."
              color="yellow"
              index={5}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden px-6 py-32">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 animate-gradient"></div>
        <div className="absolute inset-0 bg-black/20"></div>

        <div className="container relative mx-auto">
          <Card className="overflow-hidden border-0 bg-white/10 backdrop-blur-lg">
            <CardContent className="p-16 text-center text-white">
              <div className="mb-6 inline-flex items-center justify-center rounded-full bg-white/20 p-4">
                <Sparkles className="h-8 w-8" />
              </div>
              <h2 className="mb-6 text-4xl font-bold">
                Ready to Transform Your Loan Process?
              </h2>
              <p className="mx-auto mb-10 max-w-2xl text-xl text-blue-100">
                Join the future of banking with AI-powered loan committees. Experience faster, more accurate, and fair lending decisions.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
                <Button size="lg" variant="secondary" className="button-modern text-lg px-8 py-6" asChild>
                  <Link href="/apply">
                    <Bot className="mr-2 h-5 w-5" />
                    Apply Now
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="button-modern border-white/30 bg-white/10 text-lg text-white hover:bg-white/20 px-8 py-6" asChild>
                  <Link href="/dashboard">
                    <Scale className="mr-2 h-5 w-5" />
                    View Dashboard
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}

function StatCard({
  value,
  label,
  color,
  delay
}: {
  value: string
  label: string
  color: string
  delay: number
}) {
  const colorClasses = {
    blue: "text-blue-600 dark:text-blue-400",
    purple: "text-purple-600 dark:text-purple-400",
    indigo: "text-indigo-600 dark:text-indigo-400"
  }

  return (
    <div
      className="hover-lift rounded-2xl bg-white/80 p-6 shadow-lg backdrop-blur-sm dark:bg-gray-800/80"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`text-5xl font-bold ${colorClasses[color as keyof typeof colorClasses]} mb-2`}>
        {value}
      </div>
      <div className="text-sm text-gray-600 dark:text-gray-400">
        {label}
      </div>
    </div>
  )
}

function EnhancedAgentCard({
  name,
  color,
  icon: Icon,
  description,
  index
}: {
  name: string
  color: string
  icon: any
  description: string
  index: number
}) {
  const colorConfig = {
    gray: {
      bg: "bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900",
      text: "text-gray-700 dark:text-gray-300",
      border: "border-gray-200 dark:border-gray-700"
    },
    green: {
      bg: "bg-gradient-to-br from-green-100 to-emerald-200 dark:from-green-900 dark:to-emerald-950",
      text: "text-green-700 dark:text-green-300",
      border: "border-green-200 dark:border-green-700"
    },
    red: {
      bg: "bg-gradient-to-br from-red-100 to-rose-200 dark:from-red-900 dark:to-rose-950",
      text: "text-red-700 dark:text-red-300",
      border: "border-red-200 dark:border-red-700"
    },
    purple: {
      bg: "bg-gradient-to-br from-purple-100 to-violet-200 dark:from-purple-900 dark:to-violet-950",
      text: "text-purple-700 dark:text-purple-300",
      border: "border-purple-200 dark:border-purple-700"
    },
    blue: {
      bg: "bg-gradient-to-br from-blue-100 to-indigo-200 dark:from-blue-900 dark:to-indigo-950",
      text: "text-blue-700 dark:text-blue-300",
      border: "border-blue-200 dark:border-blue-700"
    }
  }

  const config = colorConfig[color as keyof typeof colorConfig]

  return (
    <Card
      className={`card-modern group ${config.border} animate-fade-in-up`}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <CardContent className="p-8">
        <div className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl ${config.bg} shadow-lg transition-all group-hover:scale-110 group-hover:shadow-xl`}>
          <Icon className={`h-8 w-8 ${config.text}`} />
        </div>
        <h3 className={`mb-3 text-2xl font-bold ${config.text}`}>{name}</h3>
        <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{description}</p>

        {/* Agent role badge */}
        <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/50 px-3 py-1 text-xs font-medium dark:bg-black/20">
          <Bot className="h-3 w-3" />
          AI Agent
        </div>
      </CardContent>
    </Card>
  )
}

function EnhancedFeatureCard({
  icon: Icon,
  title,
  description,
  color,
  index
}: {
  icon: any
  title: string
  description: string
  color: string
  index: number
}) {
  const colorConfig = {
    blue: {
      bg: "bg-blue-100 dark:bg-blue-900/50",
      text: "text-blue-600 dark:text-blue-400",
      border: "hover:border-blue-300 dark:hover:border-blue-700"
    },
    green: {
      bg: "bg-green-100 dark:bg-green-900/50",
      text: "text-green-600 dark:text-green-400",
      border: "hover:border-green-300 dark:hover:border-green-700"
    },
    purple: {
      bg: "bg-purple-100 dark:bg-purple-900/50",
      text: "text-purple-600 dark:text-purple-400",
      border: "hover:border-purple-300 dark:hover:border-purple-700"
    },
    red: {
      bg: "bg-red-100 dark:bg-red-900/50",
      text: "text-red-600 dark:text-red-400",
      border: "hover:border-red-300 dark:hover:border-red-700"
    },
    indigo: {
      bg: "bg-indigo-100 dark:bg-indigo-900/50",
      text: "text-indigo-600 dark:text-indigo-400",
      border: "hover:border-indigo-300 dark:hover:border-indigo-700"
    },
    yellow: {
      bg: "bg-yellow-100 dark:bg-yellow-900/50",
      text: "text-yellow-600 dark:text-yellow-400",
      border: "hover:border-yellow-300 dark:hover:border-yellow-700"
    }
  }

  const config = colorConfig[color as keyof typeof colorConfig]

  return (
    <Card
      className={`card-modern border-2 ${config.border} animate-fade-in-up`}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <CardContent className="p-8 text-center">
        <div className={`mb-6 mx-auto flex h-20 w-20 items-center justify-center rounded-2xl ${config.bg} shadow-lg transition-all hover:scale-110 hover:shadow-xl hover-glow`}>
          <Icon className={`h-10 w-10 ${config.text}`} />
        </div>
        <h3 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">{title}</h3>
        <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{description}</p>
      </CardContent>
    </Card>
  )
}
