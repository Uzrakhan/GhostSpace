import { motion } from "framer-motion";

type Props = {
  driveSize: number;
  driveFiles: any[];
  formatSize: (bytes: number) => string;
};

export default function DriveUsagePanel({
  driveSize,
  driveFiles,
  formatSize,
}: Props) {

  return (
    <div className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015] mb-8 flex items-center justify-between">
        <div>
            <p className="gs-mono text-[10px] text-zinc-600 tracking-[0.2em] uppercase mb-2">
                Drive Storage
            </p>
            <p className="gs-syne text-3xl font-bold">{formatSize(driveSize)}</p>
            <p className="gs-mono text-[11px] text-zinc-600 mt-1">{driveFiles.length} files detected</p>
        </div>
        <div className="text-right hidden md:block">
            <div className="w-32 h-1.5 bg-white/[0.05] rounded-full overflow-hidden mb-1.5">
                <motion.div className="h-full bg-white/40 rounded-full"
                    initial={{ width:0 }}
                    animate={{ width: driveSize > 0 ? `${Math.min(100,(driveSize/(15*1024*1024*1024))*100)}%` : "0%" }}
                    transition={{ delay:0.5, duration:1.2, ease:[0.16,1,0.3,1] }}/>
            </div>
            <span className="gs-mono text-[10px] text-zinc-400">
                of 15GB
            </span>
        </div>
    </div>
  );
}