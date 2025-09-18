/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";

type HistPoint = { date: string; price: number; market?: string };

function toISO(dateStr: string): string {
  // Normalize various date formats to ISO yyyy-mm-dd for sorting
  if (!dateStr) return new Date().toISOString().slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return dateStr; // already ISO-like
  if (/^\d{2}\/\d{2}\/\d{4}/.test(dateStr)) {
    const [dd, mm, yyyy] = dateStr.split("/");
    return `${yyyy}-${mm}-${dd}`;
  }
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? new Date().toISOString().slice(0, 10) : d.toISOString().slice(0, 10);
}

function formatOut(dateStr: string): string {
  // Output compact label dd/MM for chart, keep original for Day+N
  const d = new Date(toISO(dateStr));
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function generateMockHistory(days = 45, base = 1800): HistPoint[] {
  const out: HistPoint[] = [];
  let price = base;
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    // random walk with slight trend
    const drift = Math.sin(i / 6) * 8; // smooth seasonality
    const noise = (Math.random() - 0.5) * 20;
    price = Math.max(200, Math.round(price + drift + noise));
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    out.push({ date: d.toISOString().slice(0, 10), price });
  }
  return out.map(p => ({ ...p, date: formatOut(p.date) }));
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const crop = searchParams.get("crop") || "Onion";

  try {
    const API_KEY = process.env.DATA_GOV_KEY;
    const RESOURCE_ID = "9ef84268-d588-465a-a308-a864a43d0070"; // daily mandi prices

    let historical: HistPoint[] = [];
    if (API_KEY) {
      try {
        const url = `https://api.data.gov.in/resource/${RESOURCE_ID}?api-key=${API_KEY}&format=json&filters[commodity]=${encodeURIComponent(crop)}&limit=2000`;
        const response = await fetch(url, { next: { revalidate: 3600 } });
        if (!response.ok) throw new Error(`API request failed: ${response.statusText}`);
        const json = await response.json();
        if (!json.records || json.records.length === 0) throw new Error("Empty records");

        // Group prices by date and aggregate by median to avoid outliers across markets
        const byDate = new Map<string, number[]>();
        for (const r of json.records) {
          const price = parseFloat(r.modal_price);
          if (!isNaN(price) && r.arrival_date) {
            const key = formatOut(r.arrival_date);
            const arr = byDate.get(key) || [];
            arr.push(price);
            byDate.set(key, arr);
          }
        }

        const median = (arr: number[]) => {
          const a = [...arr].sort((x, y) => x - y);
          const mid = Math.floor(a.length / 2);
          return a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2;
        };

        historical = Array.from(byDate.entries())
          .map(([date, prices]) => ({ date, price: Math.round(median(prices)) }))
          .sort((a, b) => new Date(toISO(a.date)).getTime() - new Date(toISO(b.date)).getTime())
          .slice(-90); // keep last ~90 days
      } catch (apiErr) {
        console.warn("Falling back to mock data due to API error:", apiErr);
        historical = generateMockHistory(45, 1800);
      }
    } else {
      // Local/dev fallback without an API key
      historical = generateMockHistory(45, 1800);
    }

    if (historical.length === 0) {
      throw new Error(`No valid price data for "${crop}".`);
    }

    // Forecast using Holt's linear method (double exponential smoothing)
    function holt(series: number[], horizon = 90, alpha = 0.4, beta = 0.3): number[] {
      if (series.length < 3) return Array.from({ length: horizon }, () => series[series.length - 1]);
      let level = series[0];
      let trend = series[1] - series[0];
      for (let t = 1; t < series.length; t++) {
        const prevLevel = level;
        level = alpha * series[t] + (1 - alpha) * (level + trend);
        trend = beta * (level - prevLevel) + (1 - beta) * trend;
      }
      const out: number[] = [];
      for (let k = 1; k <= horizon; k++) {
        let val = level + k * trend;
        // Clamp day-over-day pct change to ±2% for realism
        const prev = k === 1 ? series[series.length - 1] : out[k - 2];
        const pct = prev > 0 ? (val - prev) / prev : 0;
        const clampedPct = Math.max(-0.02, Math.min(0.02, pct));
        val = prev * (1 + clampedPct);
        out.push(Math.max(0, Math.round(val)));
      }
      return out;
    }

    const series = historical.slice(-120).map((p) => p.price); // use up to last 120 days
    const lastPoint = historical[historical.length - 1];
    const baseDate = new Date(toISO(lastPoint.date));
    const forecastValues = holt(series, 90, 0.5, 0.3);
    const forecast = forecastValues.map((val, i) => {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + (i + 1));
      return { date: formatOut(d.toISOString().slice(0, 10)), price: val };
    });

    const source = API_KEY ? "live" : "mock";
    return NextResponse.json({ crop, historical, forecast, meta: { source } });
  } catch (err) {
    console.error(err);
    const errorMsg = err instanceof Error ? err.message : "Failed to fetch forecast";
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}
