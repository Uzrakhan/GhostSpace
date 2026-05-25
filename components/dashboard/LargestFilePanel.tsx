type Props = {
  largestDriveFiles: any[];
  formatSize: (bytes: number) => string;
  getFileIcon: (mime: string) => string;
};

export default function LargestFilesPanel({
  largestDriveFiles,
  formatSize,
  getFileIcon,
}: Props) {

  return (
    <div className="border border-white/[0.07] rounded-xl p-6 bg-white/[0.015] mb-8">

          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-[10px] text-zinc-600 uppercase tracking-[0.2em]">
                Largest Files
              </p>

              
              <h2 className="text-2xl font-bold mt-2">
                File consuming the most storage
              </h2>
            </div>
          </div>

          <div className="space-y-3">

            {largestDriveFiles.slice(0, 10).map((file: any, i: number) => (

              <div
                key={file.id}
                className="flex items-center justify-between p-4 rounded-xl border border-white/[0.05] bg-white/[0.02]"
              >

                <div className="min-w-0">
                  <span>
                    {getFileIcon(file.mimeType)}
                  </span>
                  <p className="text-sm font-medium truncate">
                    {file.name}
                  </p>

                  <p className="text-xs text-zinc-500 mt-1">
                    {formatSize(Number(file.size))}
                  </p>
                </div>

                <a
                  href={`https://drive.google.com/file/d/${file.id}/view`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs px-3 py-2 rounded-lg border border-white/[0.08] hover:bg-white/[0.05] transition"
                >
                  Open
                </a>

              </div>

            ))}

          </div>
    </div>
  );
}