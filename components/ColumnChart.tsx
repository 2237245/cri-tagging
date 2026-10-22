"use client";

export function ColumnChart({ title, columns, note }: {
  title: string;
  columns: { label: string; count: number }[];
  note?: string;
}) {
  const width = Math.max(280, columns.length * 72 + 42);
  const top = 30, bottom = 200;
  const max = Math.max(1, ...columns.map((column) => column.count));
  const step = (width - 48) / Math.max(1, columns.length);
  return <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
    <h2 className="font-bold text-base mb-2">{title}</h2>
    {columns.length > 4 && <p className="text-xs text-slate-500 mb-2 sm:hidden">Swipe across to see all columns.</p>}
    {columns.length ? <div className="overflow-x-auto" tabIndex={0} aria-label={`${title} chart; scroll horizontally for all columns`}>
      <svg role="img" aria-label={`${title}: ${columns.map((c) => `${c.label}: ${c.count}`).join(", ")}`} viewBox={`0 0 ${width} 260`} className="w-full" style={{ minWidth: columns.length > 4 ? width : undefined }}>
        {[0, max].map((tick) => { const y = bottom - (tick / max) * (bottom - top); return <g key={tick}><line x1="38" y1={y} x2={width} y2={y} stroke="#e2e8f0" /><text x="29" y={y + 4} textAnchor="end" fontSize="11" fill="#64748b">{tick}</text></g>; })}
        {columns.map((column, index) => {
          const x = 44 + index * step;
          const height = column.count / max * (bottom - top);
          const barWidth = Math.min(48, step * 0.62);
          return <g key={column.label}>
            <title>{column.label}: {column.count}</title>
            <rect x={x + (step - barWidth) / 2} y={bottom - height} width={barWidth} height={height} rx="2" fill="#0369a1" />
            <text x={x + step / 2} y={bottom - height - 7} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">{column.count}</text>
            <text x={x + step / 2} y={bottom + 20} textAnchor="middle" fontSize="11" fill="#334155">{column.label.split(" ").map((word, i) => <tspan key={i} x={x + step / 2} dy={i ? 14 : 0}>{word}</tspan>)}</text>
          </g>;
        })}
      </svg>
    </div> : <p className="text-sm text-slate-500 py-6">No records for this car filter.</p>}
    {note && <p className="text-xs text-slate-500 mt-2">{note}</p>}
  </section>;
}
