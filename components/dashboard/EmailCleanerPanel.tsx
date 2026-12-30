import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ConfirmActionModal from "@/components/dashboard/ConfirmActionModal";

type Props = {
  activeTab: "large" | "promotions" | "spam";
  setActiveTab: React.Dispatch<
    React.SetStateAction<"large" | "promotions" | "spam">
  >;

  selectedEmails: string[];
  setSelectedEmails: React.Dispatch<
    React.SetStateAction<string[]>
  >;

  deleteHistory: any[];

  currentEmails: any[];
  paginatedEmails: any[];

  page: number;
  setPage: React.Dispatch<
    React.SetStateAction<number>
  >;

  PAGE_SIZE: number;

  openingId: string | null;
  setOpeningId: React.Dispatch<
    React.SetStateAction<string | null>
  >;

  loadingLarge: boolean;
  loadingPromotions: boolean;
  loadingSpam: boolean;

  formatSize: (bytes: number) => string;

  toggleSelect: (id: string) => void;

  handleDelete: () => Promise<void> | void;

  handleUndo: () => void;

  emailCache: React.MutableRefObject<Map<string, any>>;

  session: any;

  router: any;

  isDemo?: boolean;
};


export default function EmailCleanerPanel({
  activeTab,
  setActiveTab,
  selectedEmails,
  setSelectedEmails,
  deleteHistory,
  currentEmails,
  paginatedEmails,
  page,
  setPage,
  PAGE_SIZE,
  openingId,
  setOpeningId,
  loadingLarge,
  loadingPromotions,
  loadingSpam,
  formatSize,
  toggleSelect,
  handleDelete,
  handleUndo,
  emailCache,
  session,
  router,
  isDemo = false,
}: Props) {

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isLoading =
    activeTab === "large"
      ? loadingLarge
      : activeTab === "promotions"
      ? loadingPromotions
      : loadingSpam;

  const selectedBytes = currentEmails
    .filter((e) => selectedEmails.includes(e.id))
    .reduce((sum, e) => sum + Number(e.size || 0), 0);

  const executeTrash = async () => {
    setDeleting(true);
    try {
      await handleDelete();
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <ConfirmActionModal
        open={confirmOpen}
        eyebrow="Gmail Cleanup"
        title={`Move ${selectedEmails.length} email${selectedEmails.length !== 1 ? "s" : ""} to Trash?`}
        description="Selected emails will be moved to Gmail Trash. You can click Undo right after or restore them within 30 days."
        itemCount={selectedEmails.length}
        itemLabel={selectedEmails.length === 1 ? "email" : "emails"}
        estimatedSize={formatSize(selectedBytes)}
        confirmLabel="Move to Trash"
        tone="danger"
        loading={deleting}
        onConfirm={executeTrash}
        onCancel={() => setConfirmOpen(false)}
      />

      <div>
        {/* Tab bar */}
        <div className="flex items-center border-b border-white/[0.06] px-2">
        {(["large","promotions","spam"] as const).map((tab) => (
            <button 
            key={tab}
            onClick={() => { setActiveTab(tab); setSelectedEmails([]); }}
            className={`gs-mono text-[11px] px-5 py-3.5 relative capitalize tracking-[0.08em] transition-colors ${
                activeTab === tab ? "text-white" : "text-zinc-400 hover:text-zinc-400"
            }`}
            >
            {tab}
            {activeTab === tab && (
                <motion.div layoutId="tab-line" className="absolute bottom-0 left-0 right-0 h-px bg-white" />
            )}
            </button>
        ))}
        <div className="flex-1"/>
        <div className="flex items-center gap-2 px-2">
            <AnimatePresence>
            {selectedEmails.length > 0 && (
                <motion.button
                initial={{ opacity:0, x:8 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:8 }}
                onClick={() => setConfirmOpen(true)}
                className="gs-mono text-[10px] px-3 py-1.5 bg-red-500/15 text-red-400 border border-red-500/20 rounded-md hover:bg-red-500/25 transition"
                >
                Trash {selectedEmails.length}
                </motion.button>
            )}
            </AnimatePresence>
            {deleteHistory.length > 0 && (
            <button
                onClick={handleUndo}
                className="gs-mono text-[10px] px-3 py-1.5 border border-white/[0.06] text-zinc-400 rounded-md hover:text-white/60 hover:border-white/15 transition"
            >
                ↩ Undo
            </button>
            )}
        </div>
        </div>

        {/* Section heading */}
        <div className="px-6 py-4 border-b border-white/[0.04]">
        <p className="gs-mono text-[10px] text-zinc-400">
            {activeTab === "large" ? "Large Emails You Can Clean" :
            activeTab === "promotions" ? "Promotions You Can Delete" : "Spam Emails"}
            <span className="ml-3 text-zinc-400">({currentEmails.length})</span>
        </p>
        </div>

        {/* Email rows */}
        <div className="p-4 space-y-2 max-h-[500px] overflow-y-auto">
        {isLoading ? (
            <div className="space-y-2">
            {[...Array(6)].map((_,i) => (
                <div 
                className="flex items-center gap-4 p-4 rounded-lg border border-white/[0.06] bg-white/[0.01] animate-pulse"
                key={i}
                >
                <div className="w-4 h-4 border border-white/10 rounded"/>
                <div className="flex-1 space-y-2">
                    <div className="h-3 w-1/2 bg-white/10 rounded" />
                    <div className="h-2 w-1/3 bg-white/10 rounded" />
                </div>
                <div className="w-10 h-3 bg-white/10 rounded" />
                <div className="w-12 h-6 border border-white/10 rounded" />
                </div>
            ))}
            </div>
        ) : currentEmails.length === 0 ? (
            <motion.div
            initial={{ opacity:0 }}
            animate={{ opacity:1 }}
            className="text-center py-16 gs-mono text-[11px] text-zinc-400"
            >
            No emails in this category.
            </motion.div>
        ) : (
            <>
            <AnimatePresence>
                {paginatedEmails.map((email, index) => (
                <motion.div
                    key={email.id ?? `${email.subject}-${email.date}-${index}`}
                    layout
                    initial={{ opacity:0, x:-6 }}
                    animate={{ opacity:1, x:0 }}
                    exit={{ opacity:0, x:6 }}
                    transition={{ delay: index * 0.03, duration:0.3 }}
                    onClick={() => toggleSelect(email.id)}
                    className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-colors ${
                    selectedEmails.includes(email.id)
                        ? "border-white/20 bg-white/[0.05]"
                        : "border-white/[0.06] bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/10"
                    }`}
                >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                    selectedEmails.includes(email.id)
                        ? "bg-white border-white"
                        : "border-white/20"
                    }`}>
                    {selectedEmails.includes(email.id) && (
                        <svg width="8" height="6" viewBox="0 0 8 6">
                        <path d="M1 3L3 5L7 1" stroke="black" strokeWidth="1.5" fill="none"/>
                        </svg>
                    )}
                    </div>

                    <div className="flex-1 min-w-0">
                    <p className="gs-syne text-sm font-bold text-white/85 truncate">
                        {email.subject}
                    </p>
                    <p className="gs-mono text-[11px] text-zinc-400 mt-0.5">
                        {email.from}
                    </p>
                    <p className="gs-mono text-[10px] text-zinc-400 mt-0.5">
                        {email.date}
                    </p>
                    </div>

                    <div className="text-right">
                    <p className="gs-mono text-[12px] text-white/50">
                        {formatSize(email.size)}
                    </p>
                    </div>

                    <button
                    onClick={(e) => {
                        e.stopPropagation();
                        const cached = emailCache.current.get(email.id);
                        if (cached) {
                        sessionStorage.setItem("email-preview", JSON.stringify(cached));
                        }
                        setOpeningId(email.id);
                        router.push(
                          `/email?id=${encodeURIComponent(email.id)}${isDemo ? "&demo=true" : ""}`
                        );
                    }}
                    className="gs-mono text-[10px] border border-white/10 px-3 py-1.5 rounded-md"
                    >
                    {openingId === email.id ? "Opening..." : "View"}
                    </button>
                </motion.div>
                ))}
            </AnimatePresence>

            <div className="flex items-center justify-between mt-4 px-2">
                <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="gs-mono text-[10px] px-3 py-1.5 border border-white/[0.08] rounded-md text-zinc-500 hover:text-white/70 hover:border-white/20 transition"
                >
                ← Prev
                </button>

                <span className="gs-mono text-[10px] text-zinc-400">
                Page {page}
                </span>

                <button
                onClick={() =>
                    setPage((p) =>
                    p * PAGE_SIZE < currentEmails.length ? p + 1 : p
                    )
                }
                className="gs-mono text-[10px] px-3 py-1.5 border border-white/[0.08] rounded-md text-zinc-500 hover:text-white/70 hover:border-white/20 transition"
                >
                Next →
                </button>
            </div>
            </>
        )}
        </div>
      </div>
    </>
  );
}