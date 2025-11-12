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
import type { Evaluation, EvaluationCriteria } from "@/types"

interface AveragePerformanceChartProps {
  evaluations: Evaluation[]
}

const criteriaLabels: Record<EvaluationCriteria, string> = {
  punctuality: 'Puntualidad',
  proactivity: 'Proactividad',
  teamwork: 'Trabajo en Equipo',
  communication: 'Comunicación',
  competency: 'Competencia',
};

export function AveragePerformanceChart({ evaluations }: AveragePerformanceChartProps) {
  const criteriaTotals: Record<EvaluationCriteria, number> = {
    punctuality: 0,
    proactivity: 0,
    teamwork: 0,
    communication: 0,
    competency: 0,
  };

  evaluations.forEach(ev => {
    for (const key in ev.scores) {
      criteriaTotals[key as EvaluationCriteria] += ev.scores[key as EvaluationCriteria];
    }
  });

  const uniquePersonnelIds = new Set(evaluations.map(e => e.personnelId));
  const numPersonnel = uniquePersonnelIds.size > 0 ? uniquePersonnelIds.size : 1;
  const numEvalsPerPerson = evaluations.length / numPersonnel;


  const chartData = Object.keys(criteriaTotals).map(key => {
    const criterionKey = key as EvaluationCriteria;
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
            <PolarAngleAxis dataKey="criterion" fontSize={12} />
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
