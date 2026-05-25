export default function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="gs-mono text-[11px] bg-[#0d0d0d]/95 backdrop-blur-xl border border-white/[0.08] px-3 py-2 rounded-md shadow-xl">
      {label && <div className="text-zinc-500 mb-1">{label}</div>}
      {payload.map((p: any, i: number) => (
        <div key={i} className="text-white">
          {p.name}: {Number(p.value).toFixed(2)} GB
        </div>
      ))}
    </div>
  );
}