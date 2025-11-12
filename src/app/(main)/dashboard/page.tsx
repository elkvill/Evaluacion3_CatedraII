"use client"
import React from 'react'
import { MOCK_PERSONNEL, MOCK_EVALUATIONS, MOCK_SALES_DATA } from '@/lib/mock-data'
import { StatsCard } from '@/components/dashboard/stats-card'
import { TopPerformersChart } from '@/components/dashboard/top-performers-chart'
import { AveragePerformanceChart } from '@/components/dashboard/average-performance-chart'
import { QuarterlySalesChart } from '@/components/dashboard/quarterly-sales-chart'
import { Users, ClipboardCheck, Star } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'

export default function DashboardPage() {
  const { user } = useAuth();
  const totalPersonnel = MOCK_PERSONNEL.length;
  const totalEvaluations = MOCK_EVALUATIONS.length;
  const overallAverage = parseFloat((MOCK_EVALUATIONS.reduce((acc, ev) => acc + ev.averageScore, 0) / totalEvaluations).toFixed(2));
  const cashierSalesData = MOCK_SALES_DATA.filter(sale => {
    const personnel = MOCK_PERSONNEL.find(p => p.id === sale.personnelId);
    return personnel?.position.toLowerCase().includes('cajero');
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Hola, {user?.displayName || 'Gerente'}!</h1>
        <p className="text-muted-foreground">Aquí tienes un resumen de la actividad de tu equipo.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatsCard 
          title="Personal Total"
          value={totalPersonnel.toString()}
          icon={Users}
          description="Miembros activos en el equipo"
        />
        <StatsCard 
          title="Evaluaciones Realizadas"
          value={totalEvaluations.toString()}
          icon={ClipboardCheck}
          description="Total de evaluaciones completadas"
        />
        <StatsCard 
          title="Promedio General"
          value={overallAverage.toString()}
          icon={Star}
          description="Calificación promedio de desempeño"
        />
      </div>
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
        <TopPerformersChart evaluations={MOCK_EVALUATIONS} personnel={MOCK_PERSONNEL} />
        <AveragePerformanceChart evaluations={MOCK_EVALUATIONS} />
      </div>
       <div className="grid gap-6">
        <QuarterlySalesChart salesData={cashierSalesData} />
      </div>
    </div>
  )
}
