import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { TrendingUp, Loader2, BarChart3 } from 'lucide-react'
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

// Color palette for pie chart (up to 10 segments)
const CHART_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#F97316', // Orange
  '#6366F1', // Indigo
  '#94A3B8', // Gray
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
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
        <p className="font-semibold text-gray-900">{payload[0].name}</p>
        <p className="text-sm text-gray-600">
          Market Share: <span className="font-bold text-blue-600">{payload[0].value.toFixed(1)}%</span>
        </p>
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
      className="text-sm font-bold"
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 rounded-lg p-2">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Market Share Analyzer</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Input Card */}
        <Card className="mb-8 shadow-lg border-blue-100">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900">Analyze Market Share</CardTitle>
            <CardDescription>Enter a company name to analyze its market position and competitors</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Input
                type="text"
                placeholder="Enter company name..."
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                onKeyPress={handleKeyPress}
                className="h-12 text-base"
                autoFocus
                disabled={loading}
              />
              <Button
                onClick={handleAnalyze}
                disabled={loading}
                className="h-12 px-8 bg-blue-600 hover:bg-blue-700 text-white font-medium"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin h-4 w-4 mr-2" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Analyze
                  </>
                )}
              </Button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
                <div className="flex items-center gap-3">
                  <Loader2 className="animate-spin h-5 w-5 text-blue-600" />
                  <p className="text-sm text-blue-700 font-medium">Analyzing market data and identifying competitors...</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results Panel */}
        {response && !loading && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* Company & Sector Info */}
            <Card className="shadow-lg border-blue-100">
              <CardHeader>
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <CardTitle className="text-2xl text-gray-900">{response.company}</CardTitle>
                    <CardDescription className="mt-1">
                      {response.business_category} • {response.market_classification}
                    </CardDescription>
                  </div>
                  <Badge className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-base">
                    {response.sector}
                  </Badge>
                </div>
              </CardHeader>
            </Card>

            {/* Market Share Chart */}
            <Card className="shadow-lg border-blue-100">
              <CardHeader>
                <CardTitle className="text-xl text-gray-900">Market Share Distribution</CardTitle>
                <CardDescription>
                  Data Period: {response.data_period}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="w-full h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={response.marketData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={renderCustomLabel}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="marketShare"
                        nameKey="company"
                      >
                        {response.marketData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend
                        verticalAlign="bottom"
                        height={36}
                        formatter={(value, entry: any) => (
                          <span className="text-sm text-gray-700">
                            {value} ({entry.payload.marketShare.toFixed(1)}%)
                          </span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend with color-coded companies */}
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {response.marketData.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div
                        className="w-4 h-4 rounded-full flex-shrink-0"
                        style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{item.company}</p>
                      </div>
                      <div className="flex-shrink-0">
                        <p className="text-sm font-bold text-gray-900">{item.marketShare.toFixed(1)}%</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Sources */}
            {response.sources && response.sources.length > 0 && (
              <Card className="shadow-lg border-blue-100">
                <CardHeader>
                  <CardTitle className="text-lg text-gray-900">Data Sources</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {response.sources.map((source, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-blue-600 font-bold mt-0.5">•</span>
                        <span className="text-sm text-gray-700">{source}</span>
                      </li>
                    ))}
                  </ul>
                  <Separator className="my-4" />
                  <p className="text-xs text-gray-500">
                    Data as of {response.data_period}. Market shares are approximate and may vary based on data sources.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
