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
import type { Evaluation, EvaluationCriterion } from "@/types"
import { evaluationCriteria, criteriaLabels } from "@/types"

interface AveragePerformanceChartProps {
  evaluations: Evaluation[]
}

export function AveragePerformanceChart({ evaluations }: AveragePerformanceChartProps) {
  const criteriaTotals: Record<EvaluationCriterion, number> = Object.fromEntries(
    evaluationCriteria.map(c => [c, 0])
  ) as Record<EvaluationCriterion, number>;

  evaluations.forEach(ev => {
    for (const key in ev.scores) {
        if(evaluationCriteria.includes(key as EvaluationCriterion)){
            criteriaTotals[key as EvaluationCriterion] += ev.scores[key as EvaluationCriterion];
        }
    }
  });

  const chartData = evaluationCriteria.map(key => {
    const criterionKey = key as EvaluationCriterion;
    const average = evaluations.length > 0 ? parseFloat((criteriaTotals[criterionKey] / evaluations.length).toFixed(2)) : 0;
    return {
      criterion: criteriaLabels[criterionKey],
      averageScore: average,
    };
  });

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle>Desempeño Promedio del Equipo</CardTitle>
        <CardDescription>Promedio de calificaciones por criterio.</CardDescription>
      </CardHeader>
      <CardContent>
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
      </CardContent>
    </Card>
  )
}
