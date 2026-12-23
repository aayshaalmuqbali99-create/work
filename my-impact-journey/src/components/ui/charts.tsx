"use client";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const BLUE = "#2F4BC9", ORANGE = "#F07300", GRID = "#DCE1EE", INK = "#0B1A4A", MUTED = "#525E80";
type Row = { name: string; a: number | null; b: number | null; unit?: string };
const n = (v: number | null) => (v === null ? "–" : v.toLocaleString("en", { maximumFractionDigits: 1 }));

/** Two measures on one shared scale, with exact figures labelled and a table alternative. */
export function PairBars({ rows, a, b, unit = "", caption }: { rows: Row[]; a: string; b: string; unit?: string; caption: string }) {
  const [table, setTable] = useState(false);
  return (
    <figure>
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <span className="flex items-center gap-2"><i className="size-3" style={{ background: BLUE }} />{a}</span>
        <span className="flex items-center gap-2"><i className="size-3" style={{ background: ORANGE }} />{b}</span>
        <button className="link no-print ml-auto cursor-pointer text-sm" onClick={() => setTable(!table)}>{table ? "Show chart" : "Show as table"}</button>
      </div>
      {table ? (
        <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr className="border-b border-navy"><th className="py-2 pr-4">{" "}</th><th className="py-2 pr-4">{a}</th><th className="py-2">{b}</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.name} className="border-b border-line"><th className="py-2 pr-4 font-medium" dir="auto">{r.name}</th><td className="py-2 pr-4 tabular-nums">{n(r.a)}{r.unit ?? unit}</td><td className="py-2 tabular-nums">{n(r.b)}{r.unit ?? unit}</td></tr>)}</tbody></table></div>
      ) : (
        <div role="img" aria-label={`${caption}. ${rows.map((r) => `${r.name}: ${a} ${n(r.a)}${r.unit ?? unit}, ${b} ${n(r.b)}${r.unit ?? unit}`).join(". ")}`} style={{ height: rows.length * 84 + 10 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} layout="vertical" margin={{ left: 0, right: 56, top: 0, bottom: 0 }} barGap={2} barCategoryGap="26%">
              <CartesianGrid horizontal={false} stroke={GRID} />
              <XAxis type="number" hide domain={[0, "dataMax"]} />
              <YAxis type="category" dataKey="name" width={150} tickLine={false} axisLine={{ stroke: MUTED }} tick={{ fill: INK, fontSize: 13, width: 140 }} />
              <Tooltip cursor={{ fill: "#F3F5FB" }} content={({ active, payload }) => {
                const r = payload?.[0]?.payload as Row | undefined;
                return active && r ? <div className="max-w-64 border border-line bg-white px-3 py-2 text-sm shadow-lg"><b className="block">{r.name}</b>{a}: {n(r.a)}{r.unit ?? unit}<br />{b}: {n(r.b)}{r.unit ?? unit}</div> : null;
              }} />
              <Bar dataKey="a" fill={BLUE} radius={[0, 4, 4, 0]} maxBarSize={18}><LabelList dataKey="a" position="right" fill={INK} fontSize={13} formatter={(v) => `${n(Number(v))}${unit}`} /></Bar>
              <Bar dataKey="b" fill={ORANGE} radius={[0, 4, 4, 0]} maxBarSize={18}><LabelList dataKey="b" position="right" fill={INK} fontSize={13} fontWeight={700} formatter={(v) => `${n(Number(v))}${unit}`} /></Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      <figcaption className="mt-3 text-sm text-slate">{caption}</figcaption>
    </figure>
  );
}

export function ProgressChart({ points, label }: { points: { name: string; value: number }[]; label: string }) {
  return (
    <div role="img" aria-label={`${label}. ${points.map((p) => `${p.name}: ${p.value}%`).join(", ")}`} className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 24, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: MUTED }} tick={{ fill: MUTED, fontSize: 13 }} padding={{ left: 24, right: 24 }} />
          <YAxis width={44} tickLine={false} axisLine={false} tick={{ fill: MUTED, fontSize: 13 }} unit="%" domain={[0, (m: number) => Math.max(100, m)]} />
          <Tooltip formatter={(v) => [`${v}%`, label]} />
          <Line dataKey="value" stroke={BLUE} strokeWidth={2} dot={{ r: 5, fill: BLUE, stroke: "#fff", strokeWidth: 2 }}><LabelList dataKey="value" position="top" fill={INK} fontSize={13} fontWeight={700} formatter={(v) => `${v}%`} /></Line>
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
