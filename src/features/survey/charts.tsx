"use client";

import { Card } from "@/components/ui/card";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function SurveyCharts({ blocks }: { blocks: { prompt: string; data: { name: string; value: number }[] }[] }) {
  return (
    <div className="space-y-4">
      {blocks.map((b) => (
        <Card key={b.prompt}>
          <h3 className="mb-3 text-sm font-semibold text-navy">{b.prompt}</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={b.data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#6d28d9" radius={6} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      ))}
    </div>
  );
}
