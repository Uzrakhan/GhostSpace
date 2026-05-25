type Props = {
  photoAnalytics: {
    estimatedUsage: number;
    percentageOfStorage: number;
  }
};

export default function VideosPanel({
  photoAnalytics,
}: Props) {

  if (!photoAnalytics) {
    return null;
  }

  const estimatedVideoUsage = photoAnalytics.estimatedUsage * 0.65;

  const formatSize = (bytes: number) => {
    const gb = bytes / (1024 * 1024 * 1024);

    if (gb >= 1) {
      return `${gb.toFixed(1)} GB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
  };

  const riskLevel = 
    estimatedVideoUsage > 10 * 1024 * 1024 * 1024
        ? "Extreme"
        : estimatedVideoUsage > 5 * 1024 * 1024 * 1024
        ? "High"
        : "Moderate";

  return (
    <div className="border border-white/[0.07] rounded-3xl p-8 bg-white/[0.02] mb-8">

      <div className="flex items-center justify-between mb-8">

        <div>

          <p className="gs-mono text-[10px] uppercase tracking-[0.3em] text-zinc-600 mb-3">
            Video Analytics
          </p>

          <h2 className="text-3xl font-semibold tracking-tight">
            Storage Heavy Media
          </h2>

        </div>

      </div>

      <div className="grid md:grid-cols-3 gap-4">

        {/* Estimated Video Usage */}
        <div className="border border-white/[0.05] rounded-2xl p-6 bg-white/[0.015]">

          <p className="text-zinc-500 text-sm">
            Estimated Video Storage
          </p>

          <h3 className="text-4xl font-bold mt-3">
            {formatSize(estimatedVideoUsage)}
          </h3>

        </div>

        {/* Video Risk */}
        <div className="border border-white/[0.05] rounded-2xl p-6 bg-white/[0.015]">

          <p className="text-zinc-500 text-sm">
            Storage Risk
          </p>

          <h3 className="text-4xl font-bold mt-3">
            {riskLevel}
          </h3>

        </div>

        {/* Storage Impact */}
        <div className="border border-white/[0.05] rounded-2xl p-6 bg-white/[0.015]">

          <p className="text-zinc-500 text-sm">
            Estimated Impact
          </p>

          <h3 className="text-4xl font-bold mt-3">
            {Math.round(
              photoAnalytics.percentageOfStorage * 0.65
            )}%
          </h3>

        </div>

      </div>

      {/* Insights */}
      <div className="mt-6 border border-white/[0.05] rounded-2xl p-5 bg-white/[0.01]">

        <p className="gs-mono text-[10px] uppercase tracking-[0.25em] text-zinc-600 mb-3">
          Video Insights
        </p>

        <div className="space-y-2 text-sm text-zinc-400">

          <p>
            • High-resolution videos are usually the fastest-growing storage category.
          </p>

          <p>
            • 4K recordings and cloud backups can rapidly consume quota.
          </p>

          <p>
            • Reviewing older videos may significantly reduce storage pressure.
          </p>

        </div>

      </div>

    </div>
  );
}