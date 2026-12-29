import { motion } from "framer-motion";
import type { DuplicateGroup } from "@/lib/types";

type Props = {
  duplicateFiles: DuplicateGroup[];
  formatSize: (bytes: number) => string;
};

export default function DuplicateStorage({
  duplicateFiles,
  formatSize,
}: Props) {
  return (
    <div className="border border-white/[0.07] rounded-3xl p-8 bg-white/[0.02] backdrop-blur-xl mb-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="gs-mono text-[10px] uppercase tracking-[0.3em] text-zinc-400 mb-3">
            Storage Intelligence
          </p>

          <h2 className="gs-syne text-3xl font-semibold tracking-tight">
            Duplicate Storage
          </h2>
        </div>

        <p className="text-zinc-500 text-sm">
          Detected via exact MD5 content hash (including renamed copies)
        </p>
      </div>

      <div className="space-y-4">
        {duplicateFiles.length === 0 && (
          <div className="border border-white/[0.05] bg-white/[0.015] rounded-2xl p-6 text-center">
            <p className="text-zinc-400">No duplicate files detected.</p>
          </div>
        )}

        {duplicateFiles.map((duplicate, i) => (
          <motion.div
            key={`${duplicate.name}-${duplicate.size}-${i}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="border border-white/[0.05] bg-white/[0.015] rounded-2xl p-5 hover:bg-white/[0.03] transition-all flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center text-lg flex-shrink-0">
                ⧉
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-medium truncate max-w-[360px]">
                    {duplicate.name}
                  </h3>
                  <span className="gs-mono text-[9px] uppercase tracking-[0.12em] px-2 py-0.5 rounded border border-white/10 text-zinc-400">
                    {duplicate.matchType === "md5" ? "Exact MD5" : "Name + Size"}
                  </span>
                </div>

                <p className="text-zinc-500 text-sm mt-1">
                  {duplicate.count} identical files detected ·{" "}
                  {formatSize(duplicate.size)} each
                </p>
              </div>
            </div>

            <div className="text-right flex-shrink-0">
              <p className="text-lg font-semibold">
                {formatSize(duplicate.wastedSpace)}
              </p>

              <p className="text-zinc-400 text-xs mt-1">Recoverable waste</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
