import { motion } from "framer-motion";

type RecoveryItem = {
  title: string;
  size: number;
  description: string
}


type Props = {
    sortedRecovery: RecoveryItem[];
    formatSize: (bytes: number) => string;
}

export default function RecoveryPanel({
    sortedRecovery,
    formatSize
}: Props) {
    return (
        <div className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015] mb-8">

          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="gs-mono text-[10px] text-zinc-600 tracking-[0.2em] uppercase">
                Recovery Opportunites
              </p>

              <h2 className="gs-syne text-2xl font-bold mt-2">
                Potential Space Recovery
              </h2>
            </div>

            <div className="text-right">
              <p className="gs-syne text-3xl font-bold">
                {formatSize(
                  sortedRecovery.reduce((sum, item) => sum + item.size, 0)
                )}
              </p>

              <p className="gs-mono text-[10px] text-zinc-600">
                estimated recoverable
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {sortedRecovery.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity:0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between border border-white/[0.05] rounded-lg p-4 bg-white/[0.01]"
              >
                <div>
                  <p className="gs-syne text-sm font-bold text-white/80">
                    {item.title}
                  </p>

                  <p className="gs-mono text-[10px] text-zinc-600 mt-1">
                    {item.description}
                  </p>
                </div>

                <div className="text-right">
                  <p className="gs-mono text-[12px] text-white/60">
                    {formatSize(item.size)}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
    )
}