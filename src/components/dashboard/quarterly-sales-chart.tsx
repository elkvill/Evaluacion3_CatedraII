"use client"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import type { QuarterlySale } from "@/types"
import { useMemo } from "react"

interface QuarterlySalesChartProps {
  salesData: QuarterlySale[]
}

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

export function QuarterlySalesChart({ salesData }: QuarterlySalesChartProps) {
  const { data, personnelNames } = useMemo(() => {
    const quarters = ["Q1", "Q2", "Q3", "Q4"];
    const personnelSet = new Set<string>();
    
    salesData.forEach(d => personnelSet.add(d.personnelName.split(' ')[0]));
    const personnelNames = Array.from(personnelSet);

    const groupedData = quarters.map(q => {
      const entry: { quarter: string; [key: string]: any } = { quarter: q };
      personnelNames.forEach(name => {
        entry[name] = 0;
      });
      return entry;
    });

    salesData.forEach(sale => {
      const quarterIndex = quarters.indexOf(sale.quarter);
      if (quarterIndex !== -1) {
        const shortName = sale.personnelName.split(' ')[0];
        if(groupedData[quarterIndex]) {
            groupedData[quarterIndex][shortName] = (groupedData[quarterIndex][shortName] || 0) + sale.sales;
        }
      }
    });

    return { data: groupedData, personnelNames };
  }, [salesData]);

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle>Ventas Trimestrales de Cajeros</CardTitle>
        <CardDescription>Rendimiento de ventas por trimestre para el personal de caja.</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={350}>
            <LineChart
              data={data}
              margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="quarter" />
              <YAxis tickFormatter={(value) => `$${Number(value).toLocaleString()}`} />
              <Tooltip
                formatter={(value, name) => [`$${Number(value).toLocaleString()}`, name]}
                contentStyle={{
                  borderRadius: "var(--radius)",
                  border: "1px solid hsl(var(--border))",
                  backgroundColor: "hsl(var(--background))",
                }}
              />
              <Legend />
              {personnelNames.map((name, index) => (
                 <Line
                    key={name}
                    type="monotone"
                    dataKey={name}
                    stroke={COLORS[index % COLORS.length]}
                    strokeWidth={2}
                    activeDot={{ r: 8 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-[350px] items-center justify-center text-muted-foreground">
            No hay datos de ventas para mostrar.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
