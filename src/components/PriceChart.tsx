/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

type Point = { date: string; price: number; market?: string };

interface Props {
  historical: Point[];
  forecast: Point[];
  crop: string;
}

export default function PriceChart({ historical, forecast, crop }: Props) {
  // Combine historical and forecast data into a single array
  const data = [
    ...historical.map((d) => ({ ...d, type: "Historical" })),
    ...forecast.map((d) => ({ ...d, type: "Forecast", date: d.date })), // Preserve forecast labels
  ];

  // Format date for better readability
  const formatDate = (date: string) => {
    // date is DD/MM/YYYY for history and forecast; keep DD/MM for axis
    const parts = date.split("/");
    if (parts.length >= 2) return `${parts[0]}/${parts[1]}`;
    return date;
  };

  // Custom tooltip to mimic the second screenshot
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-gray-200 p-2 rounded shadow-lg">
          <p className="text-gray-800">{`Date: ${label}`}</p>
          <p className="text-gray-800">{`Price: ₹${Number(payload[0].value).toLocaleString()}`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white rounded-2xl shadow-xl overflow-hidden border border-green-50"
    >
  <div className="bg-gradient-to-r from-green-700 to-emerald-700 px-6 py-4 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">📈 {crop} Price Trend</h2>
            <p className="text-sm/5 opacity-90">Historical + 3‑month predicted</p>
          </div>
          <div className="hidden md:flex gap-2">
            <span className="px-2 py-1 rounded bg-white/15 text-white text-xs font-medium">₹ per Quintal</span>
          </div>
        </div>
      </div>
      <div className="p-6">
        <div style={{ width: "100%", height: 420 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                tick={{ fontSize: 11, fill: "#374151" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                label={{ value: "Price (₹)", angle: -90, position: "insideLeft", fill: "#374151" }}
                tick={{ fontSize: 11, fill: "#374151" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#059669"
                strokeWidth={3}
                dot={{ fill: "#10b981", strokeWidth: 2, r: 3 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}
