import { motion } from "framer-motion";
import GhostSkeleton from "./GhostSkeleton";

type Props = {
  loadingOverview: boolean;
  usedPercentage: number;
  totalUsed: number;
  totalRemaining: number;
  formatSize: (bytes: number) => string;
}


export default function StorageOverview({
    loadingOverview,
    usedPercentage,
    totalUsed,
    totalRemaining,
    formatSize,
}: Props) {
    return (
        <div className="border border-white/[0.07] rounded-xl p-8 bg-white/1.5 mb-8">

          <div className="flex items-center justify-between mb-8">

            <div>
              <p className="gs-mono text-[10px] text-zinc-600 tracking-[0.2em] uppercase">
                Google Storage
              </p>

              {loadingOverview ? (
                  <GhostSkeleton className="h-10 w-40 mt-2" />
              ) : (
                <h2 className="gs-syne text-4xl font-bold mt-2">
                  {usedPercentage}% Used
                </h2>
              )}

              {loadingOverview ? (
                <GhostSkeleton className="h-3 w-32 mt-3" />
              ) : (
                <p className="gs-mono text-[11px] text-zinc-600 mt-2">
                  {formatSize(totalUsed)} of 15 GB
                </p>
              )}
            </div>

            <div className="text-right">
              <p className="gs-syne text-2xl font-bold">
                {formatSize(totalRemaining)}
              </p>

              <p className="gs-mono text-[10px] text-zinc-600">
                remaining
              </p>
            </div>

          </div>

          <div className="h-3 bg-white/[0.04] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${usedPercentage}%` }}
              transition={{ duration: 1.2 }}
              className="h-full bg-white rounded-full"
            />
          </div>

        </div>
    )
}