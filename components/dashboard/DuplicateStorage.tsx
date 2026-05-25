import { motion } from "framer-motion";

type Props = {
  duplicateFiles: any[];
  formatSize: (bytes: number) => string;
};

export default function DuplicateStorage({
  duplicateFiles,
  formatSize,
}: Props) {

  return (
    <div className="border border-white/[0.07] rounded-3xl p-8 bg-white/[0.02] backdrop-blur-xl mb-8">

        <div className="flex items-center justify-between mb-8">
        
        <div>
            <p className="gs-mono text-[10px] uppercase tracking-[0.3em] text-zinc-600 mb-3">
                Storage Intelligence
            </p>

            <h2 className="gs-syne text-3xl font-semibold tracking-tight">
                Duplicate Storage
            </h2>
        </div>

            <p className="text-zinc-500 text-sm">
                Files with matching names and sizes
            </p>
        </div>

        <div className="space-y-4">
        {duplicateFiles.length === 0 && (
            <div className="border border-white/[0.05] bg-white/[0.015] rounded-2xl p-6 text-center">
            <p className="text-zinc-400">
                No obvious duplicates detected.
            </p>
            </div>
        )}

        {duplicateFiles.map((duplicate: any, i: number) => (

            <motion.div
            key={duplicate.name + i}
            initial={{opacity:0, y:10}}
            animate={{opacity:1, y:0}}
            transition={{delay: i * 0.05}}
            className="border border-white/[0.05]
            bg-white/[0.015]
            rounded-2xl
            p-5
            hover:bg-white/[0.03]
            transition-all"
            > 
            <div className="flex items-center justify-between">

                <div className="min-w-0">

                <div className="flex items-center gap-3">

                    <div className="
                        w-10 h-10
                        rounded-xl
                        bg-white/[0.04]
                        flex items-center justify-center
                        text-lg
                        ">
                            ⧉
                    </div>
                </div>

                <div>
                    <h3 className="font-medium truncate max-w-[400px]">
                    {duplicate.name}
                    </h3>

                    <p className="text-zinc-500 text-sm mt-1">
                    {duplicate.count} matching files detected
                    </p>
                </div>
                
                </div>

            </div>

            <div className="flex items-center gap-5">
                <div className="text-right">
                <p className="text-lg font-semibold">
                    {formatSize(duplicate.wastedSpace)}
                </p>

                <p className="text-zinc-600 text-xs mt-1">
                    Potential waste
                </p>
                </div>
            </div>
            </motion.div>
        ))}
        </div>
    </div>
  );
}