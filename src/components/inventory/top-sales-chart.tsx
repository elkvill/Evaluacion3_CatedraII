"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import type { QuickSale } from "@/types"
import { useMemo } from "react"

interface TopSalesChartProps {
  sales: QuickSale[]
}

export function TopSalesChart({ sales }: TopSalesChartProps) {
  
  const topProducts = useMemo(() => {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    const recentSales = sales.filter(sale => new Date(sale.saleDate) >= oneMonthAgo);

    const productSales = recentSales.reduce((acc, sale) => {
        acc[sale.productName] = (acc[sale.productName] || 0) + sale.quantity;
        return acc;
    }, {} as Record<string, number>);

    return Object.entries(productSales)
        .map(([name, quantity]) => ({ name, quantity }))
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);

  }, [sales]);


  return (
    <Card className="shadow-md h-full">
      <CardHeader>
        <CardTitle>Top 5 Productos Vendidos (Últimos 30 días)</CardTitle>
        <CardDescription>Productos con más unidades vendidas recientemente.</CardDescription>
      </CardHeader>
      <CardContent>
        {topProducts.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topProducts} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <XAxis
                dataKey="name"
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => value.length > 10 ? `${value.substring(0, 10)}...` : value}
                />
                <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}`}
                />
                <Tooltip
                cursor={{ fill: 'hsl(var(--secondary))' }}
                content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                    return (
                        <div className="rounded-lg border bg-background p-2 shadow-sm">
                            <p className="font-bold">{`${payload[0].payload.name}`}</p>
                            <p className="text-sm text-muted-foreground">Unidades: {payload[0].value}</p>
                        </div>
                    )
                    }
                    return null
                }}
                />
                <Bar dataKey="quantity" name="Unidades Vendidas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
            </ResponsiveContainer>
        ) : (
            <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                No hay datos de ventas recientes para mostrar.
            </div>
        )}
      </CardContent>
    </Card>
  )
}
