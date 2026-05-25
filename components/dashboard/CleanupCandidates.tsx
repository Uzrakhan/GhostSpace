import { motion } from "framer-motion";

type Props = {
  cleanupCandidates: any[];
  formatSize: (bytes: number) => string;
  getCleanupReason: (file: any) => string;
};

export default function CleanupCandidates({
  cleanupCandidates,
  formatSize,
  getCleanupReason,
}: Props) {

  return (
    <div className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015] mb-8">

        <div className="flex items-center justify-between mb-5">

        <div>
            <p className="text-[10px] text-zinc-600 uppercase tracking-[0.2em]">
            Cleanup Candidates
            </p>

            <h2 className="text-2xl font-bold mt-2">
            Suggested Cleanup Targets
            </h2>
        </div>

        <p className="text-sm text-zinc-600">
            Recommended files to review for deletion
        </p>
        </div>

        <div className="space-y-3">
        {cleanupCandidates.map((file: any) => (
            <motion.div
            key={file.id}
            initial={{opacity: 0, y: 10}}
            animate={{opacity:1, y:0}}
            className="flex items-center justify-between p-4 rounded-xl border border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.03] transition-all"
            >
            <div className="min-w-0">

                <div className="flex items-center gap-3">
                    <div className="
                    w-10 h-10
                    rounded-xl
                    bg-white/[0.04]
                    flex items-center justify-center
                    text-lg
                    ">
                        ⚠
                    </div>

                    <div>

                        <p className="text-sm font-medium truncate max-w-[400px]">
                        {file.name}
                        </p>

                        <p className="text-xs text-zinc-500 mt-1">
                        {getCleanupReason(file)}
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <div className="text-right">
                <p className="text-sm font-semibold">
                    {formatSize(Number(file.size))}
                </p>

                <p className="text-xs text-zinc-600 mt-1">
                    Recoverable
                </p>
                </div>

                <a 
                href={file.webViewLink}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-lg border border-white/[0.08] text-xs hover:bg-white/[0.05] transition"
                >
                Review
                </a>
            </div>
            </motion.div>
        ))}
        </div>
    </div>
  );
}