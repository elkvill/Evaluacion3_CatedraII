"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import type { Evaluation, Personnel } from "@/types"

interface TopPerformersChartProps {
  evaluations: Evaluation[]
  personnel: Personnel[]
}

export function TopPerformersChart({ evaluations, personnel }: TopPerformersChartProps) {
  const personnelAverageScores = personnel.map(p => {
    const personEvals = evaluations.filter(e => e.personnelId === p.id);
    const totalScore = personEvals.reduce((acc, curr) => acc + curr.averageScore, 0);
    const averageScore = personEvals.length > 0 ? parseFloat((totalScore / personEvals.length).toFixed(2)) : 0;
    return {
      name: p.name.split(' ')[0], // Use first name for brevity
      averageScore,
    };
  });

  const top5 = personnelAverageScores
    .sort((a, b) => b.averageScore - a.averageScore)
    .slice(0, 5);

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle>Top 5 del Personal</CardTitle>
        <CardDescription>Personal con mejor calificación promedio.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={top5} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <XAxis
              dataKey="name"
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}`}
              domain={[0, 5]}
            />
            <Tooltip
              cursor={{ fill: 'hsl(var(--secondary))' }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-lg border bg-background p-2 shadow-sm">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col">
                          <span className="text-[0.70rem] uppercase text-muted-foreground">
                            Personal
                          </span>
                          <span className="font-bold text-muted-foreground">
                            {payload[0].payload.name}
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[0.70rem] uppercase text-muted-foreground">
                            Promedio
                          </span>
                          <span className="font-bold">
                            {payload[0].value}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                }
                return null
              }}
            />
            <Bar dataKey="averageScore" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
