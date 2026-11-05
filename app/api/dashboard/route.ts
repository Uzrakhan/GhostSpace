import { redis } from "@/lib/redis";

async function getDriveData(accessToken: string) {
    let allFiles: any[] = [];
    let pageToken: string | undefined;

    do {
        const params = new URLSearchParams({
            pageSize: "1000",
            q: "trashed = false",
            fields: "nextPageToken,files(id,name,size,mimeType,createdTime,webViewLink)",
        });

        if (pageToken) {
            params.set("pageToken", pageToken);
        }

        const res = await fetch(
            `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            }
        );

        if (!res.ok) {
            const error = await res.text();
            console.error("Drive API error:", error);
            throw new Error("Failed to fetch Google Drive files");
        }

        const data = await res.json();

        allFiles.push(...(data.files || []));
        pageToken = data.nextPageToken;

    } while (pageToken);

    console.log("Drive files fetched:", allFiles.length);

    return allFiles;
}

function analyzeDrive(files: any[]) {

    const sortedFiles = [...files]
        .filter((file: any) => file.size)
        .sort(
            (a: any, b: any) =>
                Number(b.size) - Number(a.size)
    );

    //largest files
    const largestDriveFiles = sortedFiles.slice(0, 10);

    //cleanup candidates
    const cleanupCandidates = sortedFiles.filter((file: any) => {

        const sizeMB = Number(file.size) / (1024 * 1024);

        const mime = file.mimeType || "";

        const createdYear = new Date(file.createdTime).getFullYear();

        return (
            sizeMB > 100 ||
            mime.includes("video") ||
            mime.includes("zip") ||
            mime.includes("rar") ||
            createdYear < 2024
        )
    })
    .slice(0, 12);

    //categories
    const buildCategory = (
        title: string,
        icon: string,
        files: any[]
    ) => ({
        title,
        icon,
        files,

        totalSize: files.reduce(
            (acc: number, file: any) => 
                acc + Number(file.size || 0),
            0
        )
    });

    const categories = [
        buildCategory(
            "Large Videos",
            "🎥",
            sortedFiles.filter(
                (file: any) =>
                file.mimeType?.includes("video")
            )
        ),

        buildCategory(
            "Archives",
            "🗜️",
            sortedFiles.filter(
                (file: any) =>
                file.mimeType?.includes("zip") ||
                file.mimeType?.includes("rar")
            )
        ),

        buildCategory(
            "PDF Documents",
            "📄",
            sortedFiles.filter(
                    (file: any) =>
                    file.mimeType?.includes("pdf")
            )
        ),

        buildCategory(
            "Old Files",
            "🕒",
            sortedFiles.filter((file: any) => {

                const year =
                new Date(file.createdTime)
                    .getFullYear();

                return year < 2024;

            })
        ),
    ]

    //duplicates
    const duplicateMap: Record<string, any[]> = {};

    sortedFiles.forEach((file : any) => {
        if(!file.name || !file.size) return;

        const key = `${file.name} - ${file.size}`;

        if (!duplicateMap[key]) {
            duplicateMap[key] = [];
        }

        duplicateMap[key].push(file)
    });

    const duplicateFiles = Object.values(duplicateMap)
        .filter((group: any) => group.length > 1)
        .map((group: any) => {

            const file = group[0];

            return {
                name: file.name,
                size: Number(file.size),
                mimeType: file.mimeType,
                count: group.length,

                wastedSpace: 
                    Number(file.size) * 
                    (group.length - 1),
                
                    files: group
            };
        })
        .sort(
            (a: any, b: any) => 
                b.wastedSpace - a.wastedSpace
        ).slice(0, 10);

        //total drive size
        const driveSize = sortedFiles.reduce(
            (sum: number, file: any) =>
                sum + Number(file.size),
            0
        );

        return {
            driveFiles: sortedFiles,
            largestDriveFiles,
            cleanupCandidates,
            cleanupCategories: categories,
            duplicateFiles,
            driveSize
        }
}


async function getPhotosData(
  accessToken: string
) {

  const res = await fetch(
    "https://photoslibrary.googleapis.com/v1/mediaItems?pageSize=100",
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  console.log("Photos status:", res.status);

  const data = await res.json();
  console.log("Photos error:", data.error);

  return data.mediaItems || [];

}


function analyzePhotos(
  items: any[]
) {

  const videos = items.filter(
    (item: any) =>
      item.mimeType?.includes("video")
  );

  const images = items.filter(
    (item: any) =>
      item.mimeType?.includes("image")
  );

  return {

    totalPhotos: images.length,

    totalVideos: videos.length,

    largeVideos: videos.slice(0, 10),

  };

}

export async function GET(req: Request) {
    const accessToken = req.headers.get("authorization");
    
    if(!accessToken) {
        return Response.json({
            error: "No access token"
        })
    }

    try {
        const cacheKey = `ghostspace-dashboard-v2`;

        /*
        const cached = await redis.get(cacheKey);

        if (cached) {
            return Response.json({
                success: true,
                source: "redis",
                ...cached
            });
        }
        */

        const files = await getDriveData(accessToken);
        const photos = await getPhotosData(accessToken)
        console.log("Photos count:", photos.length);

        const analytics = analyzeDrive(files);

        const photoAnalytics = analyzePhotos(photos)

        try {
            await redis.set(
                cacheKey,
                {
                    ...analytics,
                    photos,
                    photoAnalytics
                },
                {
                    ex: 60 * 15
                }
            );
        } catch (error) {
            console.error("Redis error:", error);
        }
        

        return Response.json({
            success: true,
            source: "fresh",
            ...analytics,
            photos,
            photoAnalytics: photoAnalytics
        })
    } catch(error: any) {
        console.error("Dashboard Error:", error);

        return Response.json({
            error: "Failed to fetch dashboard data",
            message: error?.message,
            stack: error?.stack,
        });
    }
}