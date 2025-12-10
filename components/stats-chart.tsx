"use client"

import { useMemo } from "react"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, PieChart, Pie, Legend, Tooltip } from "recharts"

interface StatsChartProps {
  stats: {
    total: number
    completed: number
    inProgress: number
    completedWithHelp: number
    easy: number
    medium: number
    hard: number
    streak: number
  }
}

export function StatsChart({ stats }: StatsChartProps) {
  const difficultyData = useMemo(
    () => [
      { name: "Easy", value: stats.easy, color: "#4ade80" },
      { name: "Medium", value: stats.medium, color: "#fbbf24" },
      { name: "Hard", value: stats.hard, color: "#f87171" },
    ],
    [stats],
  )

  const statusData = useMemo(
    () => [
      { name: "Completed", value: stats.completed, color: "#60a5fa" },
      { name: "In Progress", value: stats.inProgress, color: "#a78bfa" },
      { name: "With Help", value: stats.completedWithHelp, color: "#f472b6" },
    ],
    [stats],
  )

  if (stats.total === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-muted-foreground">
        <p>Add problems to see your progress charts</p>
      </div>
    )
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Difficulty Distribution */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-cream-muted">By Difficulty</h4>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={difficultyData} layout="vertical">
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                width={60}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                {difficultyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Status Distribution */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-cream-muted">By Status</h4>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData.filter((d) => d.value > 0)}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={2}
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "#f8fafc" }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value) => <span style={{ color: "#94a3b8", fontSize: "12px" }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
