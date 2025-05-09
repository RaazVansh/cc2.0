
'use client';

import type { FC } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

interface Expense {
  category: string;
  amount: number;
  currency: string;
}

interface ExpenseAnalyticsProps {
  expenses: Expense[];
  baseCurrency: string;
}

// Use Tailwind CSS color variables from globals.css for chart colors
const chartColors = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

const ExpenseAnalytics: FC<ExpenseAnalyticsProps> = ({ expenses, baseCurrency }) => {
  const chartData = expenses.reduce((acc, item) => {
    const existing = acc.find((entry) => entry.name === item.category);
    if (existing) {
      existing.value += item.amount;
    } else {
      acc.push({ name: item.category, value: item.amount });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  const chartConfig = chartData.reduce((acc, entry, index) => {
    acc[entry.name] = {
      label: entry.name,
      color: chartColors[index % chartColors.length],
    };
    return acc;
  }, {} as ChartConfig);


  if (expenses.length === 0) {
    return (
      <Card className="h-[400px] flex flex-col">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-primary">📊 Expense Analytics</CardTitle>
          <CardDescription className="text-muted-foreground">Visualize where your money goes — in {baseCurrency}.</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow flex items-center justify-center">
            <p className="text-muted-foreground">No expense data available to display.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-[400px] flex flex-col">
       <CardHeader>
        <CardTitle className="text-xl font-semibold text-primary">📊 Expense Analytics</CardTitle>
        <CardDescription className="text-muted-foreground">Visualize where your money goes — in {baseCurrency}.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[300px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent nameKey="name" hideLabel />} />
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                ))}
              </Pie>
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export default ExpenseAnalytics;

