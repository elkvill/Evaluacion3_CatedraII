"use client"

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import type { Evaluation } from "@/types"

interface AveragePerformanceChartProps {
  evaluations: Evaluation[]
}

export function AveragePerformanceChart({ evaluations }: AveragePerformanceChartProps) {
  const criteriaAverages: Record<string, { total: number, count: number, label: string }> = {};

  // Aggregate scores and counts for each criterion across all evaluations
  evaluations.forEach(ev => {
    Object.keys(ev.criteria).forEach(key => {
      if (!criteriaAverages[key]) {
        criteriaAverages[key] = { total: 0, count: 0, label: ev.criteria[key] };
      }
      criteriaAverages[key].total += ev.scores[key];
      criteriaAverages[key].count += 1;
    });
  });

  const chartData = Object.keys(criteriaAverages).map(key => {
    const { total, count, label } = criteriaAverages[key];
    return {
      criterion: label,
      averageScore: parseFloat((total / count).toFixed(2)),
    };
  });

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle>Desempeño Promedio del Equipo</CardTitle>
        <CardDescription>Promedio de calificaciones por criterio en todas las evaluaciones.</CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="criterion" fontSize={11} tickFormatter={(value) => value.length > 15 ? `${value.substring(0, 15)}...` : value}/>
              <PolarRadiusAxis angle={30} domain={[0, 5]} fontSize={10} />
              <Tooltip
                content={({ active, payload }) => {
                   if (active && payload && payload.length) {
                    return (
                      <div className="rounded-lg border bg-background p-2 shadow-sm">
                        <p className="font-bold">{`${payload[0].payload.criterion}: ${payload[0].value}`}</p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Radar
                name="Desempeño Promedio"
                dataKey="averageScore"
                stroke="hsl(var(--accent))"
                fill="hsl(var(--accent))"
                fillOpacity={0.6}
              />
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-[300px] items-center justify-center text-muted-foreground">
            No hay datos de evaluación para mostrar.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
