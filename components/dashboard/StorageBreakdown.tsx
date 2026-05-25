import {
  PieChart,
  Pie,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

import ChartTooltip from "./ChartToolTip";

type Props = {
  loadingCharts: boolean;
  pieData: any[];
  COLORS: string[];
  usedPercentage: number;
};

export default function StorageBreakdown({
  loadingCharts,
  pieData,
  COLORS,
  usedPercentage,
}: Props) {

  return (
    <div className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015]">
    
        <p className="gs-mono text-[10px] text-zinc-600 tracking-[0.2em] uppercase mb-5">
        Storage Breakdown
        </p>

        <div className="relative h-[220px]">

            <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                <Pie
                    data={pieData}
                    dataKey="value"
                    outerRadius={82}
                    innerRadius={64}
                    paddingAngle={3}
                    cornerRadius={8}
                    stroke="rgba(255,255,255,0.04)"
                    strokeWidth={1}
                >
                    {pieData.map((_, index) => (
                    <Cell
                        key={index}
                        fill={COLORS[index % COLORS.length]}
                    />
                    ))}
                </Pie>

                <Tooltip content={<ChartTooltip />} />

                </PieChart>

            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">

                <p className="text-3xl font-bold">
                {usedPercentage}%
                </p>

                <p className="text-xs text-zinc-500 uppercase tracking-[0.2em] mt-1">
                Used
                </p>

            </div>

        </div>
    
    </div>
  );
}