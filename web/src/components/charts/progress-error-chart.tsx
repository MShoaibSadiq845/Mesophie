'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

interface ErrorDatum {
  name: string;
  count: number;
  tip?: string;
}

export function ProgressErrorChart({ data }: { data: ErrorDatum[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#DDD5C5" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#5C6660' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: '#5C6660' }} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip
          contentStyle={{
            borderRadius: 12,
            border: '1px solid #DDD5C5',
            backgroundColor: '#FBF9F5',
            fontSize: 12,
          }}
        />
        <Bar dataKey="count" fill="#0F3D2E" radius={[8, 8, 0, 0]} maxBarSize={56} />
      </BarChart>
    </ResponsiveContainer>
  );
}
