type Props = {
    photoAnalytics: {
      estimatedUsage: number;
      percentageOfStorage: number;
    }
}

export default function PhotosPanel({
    photoAnalytics
}: Props) {

    if (!photoAnalytics) return null;

    const storagePressure =
      photoAnalytics.percentageOfStorage > 70
        ? "Critical"
        : photoAnalytics.percentageOfStorage > 40
        ? "Moderate"
        : "Healthy";

    const formatSize = (bytes: number) => {
      const gb = bytes / (1024 * 1024 * 1024);

      if (gb > 1) {
        return `${gb.toFixed(1)} GB`
      }

      return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;

    }

    return (
    <div className="border border-white/[0.07] rounded-3xl p-8 bg-white/[0.02] backdrop-blur-xl mb-8">

      <div className="flex items-center justify-between mb-8">

        <div>
          <p className="gs-mono text-[10px] uppercase tracking-[0.3em] text-zinc-600 mb-3">
            Google Photos
          </p>

          <h2 className="gs-syne text-3xl font-semibold">
            Media Storage Intelligence
          </h2>
        </div>

      </div>

      <div className="grid md:grid-cols-3 gap-4">

        {/* Estimated Usage */}
        <div className="border border-white/[0.05] rounded-2xl p-6 bg-white/[0.015]">
          <p className="text-zinc-500 text-sm">
            Estimated Photos Storage
          </p>

          <h3 className="text-4xl font-bold mt-3">
            {formatSize(photoAnalytics.estimatedUsage)}
          </h3>
        </div>

        {/* Percentage */}
        <div className="border border-white/[0.05] rounded-2xl p-6 bg-white/[0.015]">
          <p className="text-zinc-500 text-sm">
            Total Storage Usage
          </p>

          <h3 className="text-4xl font-bold mt-3">
            {photoAnalytics.percentageOfStorage}%
          </h3>
        </div>

        {/* Pressure */}
        <div className="border border-white/[0.05] rounded-2xl p-6 bg-white/[0.015]">
          <p className="text-zinc-500 text-sm">
            Storage Pressure
          </p>

          <h3 className="text-4xl font-bold mt-3">
            {storagePressure}
          </h3>
        </div>

      </div>

      {/* Insights */}
      <div className="mt-6 border border-white/[0.05] rounded-2xl p-5 bg-white/[0.01]">

        <p className="gs-mono text-[10px] uppercase tracking-[0.25em] text-zinc-600 mb-3">
          Insights
        </p>

        <div className="space-y-2 text-sm text-zinc-400">

          <p>
            • Photos likely represent the largest portion of your Google storage.
          </p>

          <p>
            • Videos and backups are commonly responsible for rapid storage growth.
          </p>

          <p>
            • Cleaning media storage can improve Gmail and Drive capacity.
          </p>

        </div>
      </div>

    </div>
  );
}
