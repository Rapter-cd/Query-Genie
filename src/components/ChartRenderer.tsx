"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

type ChartRendererProps = {
  spec: {
    type: "bar" | "line" | "pie" | "table" | "stat";
    xAxisKey?: string;
    yAxisKey?: string;
  };
  data: any[];
};

export default function ChartRenderer({ spec, data }: ChartRendererProps) {
  if (!data || data.length === 0) return null;
  if (spec.type === "table") return null; // Table handled separately

  if (spec.type === "stat") {
    const key = Object.keys(data[0])[0];
    const value = data[0][key];
    return (
      <div className="stat-card">
        <span className="stat-label">{key}</span>
        <span className="stat-value">{value}</span>
      </div>
    );
  }

  const { xAxisKey, yAxisKey } = spec;

  if (spec.type === "bar" && xAxisKey && yAxisKey) {
    return (
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
            <XAxis dataKey={xAxisKey} stroke="#888" />
            <YAxis stroke="#888" />
            <Tooltip
              contentStyle={{ backgroundColor: "#1e1e2d", border: "none", borderRadius: "8px" }}
            />
            <Bar dataKey={yAxisKey} fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (spec.type === "line" && xAxisKey && yAxisKey) {
    return (
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
            <XAxis dataKey={xAxisKey} stroke="#888" />
            <YAxis stroke="#888" />
            <Tooltip
              contentStyle={{ backgroundColor: "#1e1e2d", border: "none", borderRadius: "8px" }}
            />
            <Line type="monotone" dataKey={yAxisKey} stroke="#10b981" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return null;
}
