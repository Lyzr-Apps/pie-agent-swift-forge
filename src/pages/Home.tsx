import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { Loader2, Building2, TrendingUp, Target, Calendar, FileText } from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'

// TypeScript interfaces based on ACTUAL response schema
interface MarketDataItem {
  company: string
  marketShare: number
}

interface AgentResult {
  company: string
  sector: string
  marketData: MarketDataItem[]
  business_category: string
  market_classification: string
  data_period: string
  sources: string[]
}

// Agent ID from workflow.json
const AGENT_ID = "696e6020c3a33af8ef063776"

// Professional color palette for pie chart (up to 10 segments)
const CHART_COLORS = [
  '#2563EB', // Royal Blue
  '#059669', // Emerald
  '#DC2626', // Crimson
  '#7C3AED', // Violet
  '#EA580C', // Orange
  '#0891B2', // Cyan
  '#DB2777', // Pink
  '#4F46E5', // Indigo
  '#65A30D', // Lime
  '#64748B', // Slate
]

// Sample data for initial display
const SAMPLE_DATA: AgentResult = {
  company: "Example Co",
  sector: "Technology",
  business_category: "Software",
  market_classification: "B2B",
  data_period: "2024",
  marketData: [
    { company: "Example Co", marketShare: 35 },
    { company: "Competitor A", marketShare: 25 },
    { company: "Competitor B", marketShare: 20 },
    { company: "Others", marketShare: 20 }
  ],
  sources: ["Sample data for demonstration"]
}

// Custom tooltip component for pie chart
function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border-2 border-blue-500 rounded-xl shadow-2xl p-4">
        <p className="font-bold text-gray-900 text-base mb-1">{payload[0].name}</p>
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-blue-600" />
          <p className="text-sm text-gray-600">
            Market Share: <span className="font-bold text-blue-600 text-base">{payload[0].value.toFixed(1)}%</span>
          </p>
        </div>
      </div>
    )
  }
  return null
}

// Custom label component for pie chart segments
function renderCustomLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) {
  // Only show labels for segments > 5%
  if (percent < 0.05) return null

  const RADIAN = Math.PI / 180
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor={x > cx ? 'start' : 'end'}
      dominantBaseline="central"
      className="font-bold drop-shadow-lg"
      style={{ fontSize: '14px' }}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

export default function Home() {
  const [companyName, setCompanyName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [response, setResponse] = useState<AgentResult | null>(SAMPLE_DATA)

  const handleAnalyze = async () => {
    if (!companyName.trim()) {
      setError('Please enter a company name')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const result = await callAIAgent(companyName, AGENT_ID)

      if (result.success && result.response.status === 'success') {
        const agentResult = result.response.result as AgentResult
        setResponse(agentResult)
      } else {
        setError(result.response.message || 'Analysis failed. Please try again.')
      }
    } catch (e) {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAnalyze()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-2.5 shadow-lg">
              <TrendingUp className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Market Share Analyzer
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">Real-time competitive intelligence</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Input Card */}
        <Card className="mb-8 shadow-xl border-0 bg-white/90 backdrop-blur">
          <CardHeader className="space-y-3 pb-6">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-2xl text-gray-900">Analyze Market Share</CardTitle>
            </div>
            <CardDescription className="text-base">
              Enter any company name to analyze its market position and identify key competitors with real-time data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="e.g., Tesla, Apple, Nike..."
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="h-14 text-base border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  autoFocus
                  disabled={loading}
                />
              </div>
              <Button
                onClick={handleAnalyze}
                disabled={loading}
                className="h-14 px-8 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin h-5 w-5 mr-2" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Target className="h-5 w-5 mr-2" />
                    Analyze Market
                  </>
                )}
              </Button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mt-5 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg shadow-sm">
                <p className="text-sm text-red-800 font-medium">{error}</p>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="mt-5 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 rounded-r-lg shadow-sm">
                <div className="flex items-center gap-3">
                  <Loader2 className="animate-spin h-6 w-6 text-blue-600" />
                  <div>
                    <p className="text-sm text-blue-900 font-semibold">Analyzing market data...</p>
                    <p className="text-xs text-blue-700 mt-1">Identifying sector and researching competitors</p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results Panel */}
        {response && !loading && (
          <div className="space-y-6 animate-in fade-in duration-700">
            {/* Company & Sector Info */}
            <Card className="shadow-xl border-0 bg-white/90 backdrop-blur overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-blue-100 to-transparent opacity-30 rounded-full -mr-32 -mt-32" />
              <CardHeader className="relative">
                <div className="flex items-start justify-between flex-wrap gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-2 shadow-md">
                        <Building2 className="h-6 w-6 text-white" />
                      </div>
                      <CardTitle className="text-3xl text-gray-900 font-bold">{response.company}</CardTitle>
                    </div>
                    <div className="flex items-center gap-3 text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <Target className="h-4 w-4" />
                        <span className="text-sm font-medium">{response.business_category}</span>
                      </div>
                      <span className="text-gray-400">•</span>
                      <span className="text-sm font-medium">{response.market_classification}</span>
                    </div>
                  </div>
                  <Badge className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-5 py-2.5 text-base font-semibold shadow-lg">
                    {response.sector}
                  </Badge>
                </div>
              </CardHeader>
            </Card>

            {/* Market Share Chart */}
            <Card className="shadow-xl border-0 bg-white/90 backdrop-blur">
              <CardHeader className="space-y-2 pb-4">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  <CardTitle className="text-2xl text-gray-900">Market Share Distribution</CardTitle>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="h-4 w-4" />
                  <CardDescription className="text-base">
                    Data Period: {response.data_period}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="w-full h-[450px] mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={response.marketData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={renderCustomLabel}
                        outerRadius={140}
                        innerRadius={60}
                        fill="#8884d8"
                        dataKey="marketShare"
                        nameKey="company"
                        paddingAngle={2}
                      >
                        {response.marketData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                            className="hover:opacity-80 transition-opacity cursor-pointer"
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend
                        verticalAlign="bottom"
                        height={50}
                        formatter={(value, entry: any) => (
                          <span className="text-sm font-medium text-gray-700">
                            {value} ({entry.payload.marketShare.toFixed(1)}%)
                          </span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <Separator className="my-6" />

                {/* Legend with color-coded companies */}
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Detailed Breakdown</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {response.marketData.map((item, index) => (
                      <div
                        key={index}
                        className="group flex items-center gap-3 p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:shadow-md hover:scale-[1.02] transition-all cursor-pointer border border-gray-100"
                      >
                        <div
                          className="w-5 h-5 rounded-full flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform"
                          style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">{item.company}</p>
                        </div>
                        <div className="flex-shrink-0 bg-white px-3 py-1 rounded-lg shadow-sm border border-gray-200">
                          <p className="text-base font-bold text-gray-900">{item.marketShare.toFixed(1)}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sources */}
            {response.sources && response.sources.length > 0 && (
              <Card className="shadow-xl border-0 bg-white/90 backdrop-blur">
                <CardHeader className="space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-600" />
                    <CardTitle className="text-xl text-gray-900">Data Sources</CardTitle>
                  </div>
                  <CardDescription>Research reports and market intelligence</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {response.sources.map((source, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border-l-4 border-blue-500"
                      >
                        <div className="flex-shrink-0 mt-0.5">
                          <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                            {index + 1}
                          </div>
                        </div>
                        <span className="text-sm text-gray-800 leading-relaxed">{source}</span>
                      </div>
                    ))}
                  </div>
                  <Separator className="my-5" />
                  <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
                    <Calendar className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Data as of {response.data_period}. Market shares are approximate and may vary based on methodology and data sources. This analysis is for informational purposes only.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
