type Props = {
  sortedEmails: any[];
  formatSize: (bytes: number) => string;
};

export default function TopStorageConsumers({
  sortedEmails,
  formatSize,
}: Props) {

  return (
    <div className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015] mb-8">
        <div className="flex items-center justify-between mb-5">
            <p className="gs-mono text-[10px] text-zinc-600 tracking-[0.2em] uppercase">
                Largest Email Attachments
            </p>
            <span className="gs-mono text-[10px] text-zinc-700">Top 10</span>
        </div>
        <div className="space-y-1">
        {sortedEmails.slice(0, 10).map((email, i) => (
            <div key={email.id} className="flex items-center gap-4 py-3 border-b border-white/[0.04] last:border-0">
            <span className="gs-mono text-[10px] text-zinc-700 w-5 flex-shrink-0 tabular-nums">
                {String(i+1).padStart(2,"0")}
            </span>
            <div className="flex-1 min-w-0">
                <p className="gs-syne text-sm font-bold text-white/80 truncate">
                {email.subject}
                </p>
                <p className="gs-mono text-[10px] text-zinc-600">
                {email.from}
                </p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
                <div className="hidden md:block w-20 h-[2px] bg-white/[0.05] rounded-full overflow-hidden">
                <div className="h-full bg-white/50 rounded-full" style={{ width:`${Math.min(100,(email.size/(sortedEmails[0]?.size||1))*100)}%` }}/>
                </div>
                <span className="gs-mono text-[11px] text-zinc-500 tabular-nums">
                {formatSize(email.size)}
                </span>
            </div>
            </div>
        ))}
        </div>
    </div>
  );
}