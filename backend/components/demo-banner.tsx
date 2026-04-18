"use client"

export function DemoBanner() {
  const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true"

  if (!isDemoMode) return null

  return (
    <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2 text-center">
      <div className="mx-auto max-w-7xl flex items-center justify-center gap-2 text-sm">
        <span className="font-semibold text-yellow-800">🎭 Demo Mode Active</span>
        <span className="text-yellow-700">•</span>
        <span className="text-yellow-700">AI agents are using simulated responses for testing</span>
        <span className="text-yellow-700">•</span>
        <span className="text-yellow-700">Add a Groq API key for real AI analysis</span>
      </div>
    </div>
  )
}
