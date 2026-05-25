import GhostSkeleton from "./GhostSkeleton"

export default function StatCardSkeleton() {
  return (
    <div className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015] ">
      <GhostSkeleton className="h-2 w-20 mb-4" />
      <GhostSkeleton className="h-8 w-28" />
    </div>
  )
}