"use client";

import { useEffect, useRef, useState } from "react";
import { CandlestickSeries, createChart, type IChartApi, type Time } from "lightweight-charts";

import { Card } from "@/components/ui/card";

type CandlePoint = {
  time: Time;
  open: number;
  high: number;
  low: number;
  close: number;
};

export function LiveChart({ symbol }: { symbol: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { color: "transparent" },
        textColor: "#a1a1aa"
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.05)" },
        horzLines: { color: "rgba(255,255,255,0.05)" }
      },
      rightPriceScale: {
        borderColor: "rgba(255,255,255,0.08)"
      },
      timeScale: {
        borderColor: "rgba(255,255,255,0.08)"
      },
      width: containerRef.current.clientWidth,
      height: 320
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#4ade80",
      downColor: "#f87171",
      borderVisible: false,
      wickUpColor: "#4ade80",
      wickDownColor: "#f87171"
    });

    chartRef.current = chart;

    const load = async () => {
      setError(null);
      try {
        const response = await fetch(`/api/market/candles?symbol=${encodeURIComponent(symbol)}&resolution=5`);
        const json = await response.json();

        if (!response.ok || json?.data?.s !== "ok") {
          throw new Error(json?.error ?? "Unable to load chart.");
        }

        const points: CandlePoint[] = json.data.t.map((time: number, index: number) => ({
          time: time as Time,
          open: json.data.o[index],
          high: json.data.h[index],
          low: json.data.l[index],
          close: json.data.c[index]
        }));

        series.setData(points);
        chart.timeScale().fitContent();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load chart.");
      }
    };

    void load();

    const resizeObserver = new ResizeObserver(() => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: containerRef.current.clientWidth });
      }
    });

    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [symbol]);

  return (
    <Card className="min-h-[420px]">
      <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Live chart</p>
      <h2 className="mt-3 text-2xl font-semibold text-white">{symbol.toUpperCase()} price action</h2>
      <div ref={containerRef} className="mt-6 min-h-[320px] rounded-[24px] border border-white/8 bg-white/[0.02] p-2" />
      {error ? <p className="mt-3 text-sm text-amber-300">{error}</p> : null}
    </Card>
  );
}
