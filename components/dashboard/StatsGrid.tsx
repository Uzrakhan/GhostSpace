import { motion } from "framer-motion";
import StatCardSkeleton from "./StatCardSkeleton";

type Props = {
  loadingOverview: boolean;
  heavyEmails: any[];
  stats: {
    spam: number;
    promotions: number;
  };
  totalSize: number;
  formatSize: (bytes: number) => string;
};

export default function StatsGrid({
  loadingOverview,
  heavyEmails,
  stats,
  totalSize,
  formatSize,
}: Props) {

  return (
    <div className="grid md:grid-cols-4 gap-3 mb-8">
    
        {loadingOverview ? (

        [...Array(4)].map((_, i) => (
            <StatCardSkeleton key={i} />
        ))

        ) : (

        [
            { label: "Large Emails",  value: heavyEmails.length },
            { label: "Spam",          value: stats.spam },
            { label: "Promotions",    value: stats.promotions },
            { label: "Recoverable",   value: formatSize(totalSize) },
        ].map((item, i) => (
            <motion.div key={i}
            initial={{ opacity:0, y:16 }}
            animate={{ opacity:1, y:0 }}
            transition={{
                delay: i * 0.07,
                duration:0.5,
                ease:[0.16,1,0.3,1]
            }}
            className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015] hover:bg-white/[0.03] transition-colors">

            <p className="gs-mono text-[10px] text-zinc-600 tracking-[0.2em] uppercase">
                {item.label}
            </p>

            <h2 className="gs-syne text-3xl font-bold mt-3">
                {typeof item.value === "number"
                ? item.value.toLocaleString()
                : item.value}
            </h2>

            </motion.div>
        ))

        )}

    </div>
  );
}