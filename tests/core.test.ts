import { describe, expect, it } from "vitest";
import { buildUserCacheKey, checkRateLimit } from "@/lib/cache";
import { formatSize, getCleanupReason, getFileIcon } from "@/lib/formatters";
import { extractSenderRows } from "@/lib/analytics";
import {
  createDemoDriveAnalytics,
  createDemoGmailPayload,
  createDemoQuota,
  generateDemoAiAgentPlan,
  splitDuplicateGroup,
} from "@/lib/demo-data";

describe("Per-user Redis cache isolation & rate limiting", () => {
  it("generates deterministic SHA-256 namespaced keys without leaking raw user IDs", () => {
    const keyA1 = buildUserCacheKey("alice@example.com", "drive-analytics");
    const keyA2 = buildUserCacheKey("alice@example.com", "drive-analytics");
    const keyB = buildUserCacheKey("bob@example.com", "drive-analytics");

    expect(keyA1).toBe(keyA2);
    expect(keyA1).not.toBe(keyB);
    expect(keyA1).not.toContain("alice@example.com");
    expect(keyA1).toMatch(/^ghostspace:v3:[a-f0-9]{24}:drive-analytics$/);
  });

  it("enforces per-user rate limits in fallback mode", async () => {
    const uid = `test-user-${Date.now()}`;
    const r1 = await checkRateLimit(uid, "ai-test", 2, 60);
    const r2 = await checkRateLimit(uid, "ai-test", 2, 60);
    const r3 = await checkRateLimit(uid, "ai-test", 2, 60);

    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
    expect(r3.allowed).toBe(false);
    expect(r3.remaining).toBe(0);
  });
});

describe("Formatters & Drive classification", () => {
  it("formats bytes cleanly across KB, MB, GB and edge cases", () => {
    expect(formatSize(0)).toBe("0.00 MB");
    expect(formatSize(-100)).toBe("0.00 MB");
    expect(formatSize(512 * 1024)).toBe("512 KB");
    expect(formatSize(10 * 1024 * 1024)).toBe("10.00 MB");
    expect(formatSize(2.5 * 1024 * 1024 * 1024)).toBe("2.50 GB");
  });

  it("maps mime types to icons and cleanup reasons accurately", () => {
    expect(getFileIcon("video/mp4")).toBe("🎥");
    expect(getFileIcon("application/zip")).toBe("🗜️");
    expect(getFileIcon("application/pdf")).toBe("📄");

    expect(
      getCleanupReason({
        size: 500 * 1024 * 1024,
        mimeType: "video/quicktime",
        createdTime: new Date().toISOString(),
      })
    ).toBe("Large video file");

    expect(
      getCleanupReason({
        size: 12 * 1024 * 1024,
        mimeType: "application/pdf",
        createdTime: "2020-01-01T00:00:00.000Z",
      })
    ).toBe("Untouched for 2+ years");
  });
});

describe("Exact MD5 duplicate original selection", () => {
  it("keeps the cleanest original filename and marks renamed/numbered copies for trash", () => {
    const demoDrive = createDemoDriveAnalytics();
    expect(demoDrive.duplicateFiles.length).toBeGreaterThanOrEqual(3);

    const droneGroup = demoDrive.duplicateFiles.find((g) =>
      g.files.some((f) => f.name.includes("Wedding_Drone_Clip"))
    )!;
    const { original, extras } = splitDuplicateGroup(droneGroup);

    expect(original.name).toBe("Wedding_Drone_Clip.mp4");
    expect(extras.map((e) => e.name)).toContain(
      "Copy of Wedding_Drone_Clip_FINAL.mp4"
    );

    const zipGroup = demoDrive.duplicateFiles.find((g) =>
      g.files.some((f) => f.name.includes("RAW_Photos_Export"))
    )!;
    const splitZip = splitDuplicateGroup(zipGroup);
    expect(splitZip.original.name).toBe("RAW_Photos_Export.zip");
    expect(splitZip.extras[0].name).toBe("RAW_Photos_Export (1).zip");
  });
});

describe("Sender domain aggregation", () => {
  it("extracts sender domains from fromEmail, deduplicates IDs, and sorts by total size", () => {
    const rows = extractSenderRows(
      [
        {
          id: "m1",
          subject: "Heavy deck",
          from: "WeTransfer",
          fromEmail: "noreply@wetransfer.com",
          date: "1/1/2026",
          isoDate: "2026-01-01T00:00:00.000Z",
          size: 20_000_000,
        },
      ],
      [
        // Duplicate ID should not be double-counted
        {
          id: "m1",
          subject: "Heavy deck",
          from: "WeTransfer",
          fromEmail: "noreply@wetransfer.com",
          date: "1/1/2026",
          isoDate: "2026-01-01T00:00:00.000Z",
          size: 20_000_000,
        },
        {
          id: "m2",
          subject: "Deal",
          from: "Amazon",
          fromEmail: "deals@amazon.com",
          date: "1/2/2026",
          isoDate: "2026-01-02T00:00:00.000Z",
          size: 5_000_000,
        },
      ],
      []
    );

    expect(rows).toHaveLength(2);
    expect(rows[0].domain).toBe("wetransfer.com");
    expect(rows[0].count).toBe(1);
    expect(rows[0].totalSize).toBe(20_000_000);
    expect(rows[1].domain).toBe("amazon.com");
  });
});

describe("Executable AI Cleanup Agent planner", () => {
  it("respects PDF exclusion constraints strictly", () => {
    const quota = createDemoQuota();
    const drive = createDemoDriveAnalytics();
    const gmail = createDemoGmailPayload();

    const result = generateDemoAiAgentPlan("Free 2 GB without touching PDFs", {
      usedPercentage: 86,
      totalUsed: quota.used,
      totalLimit: quota.limit,
      duplicateFiles: drive.duplicateFiles,
      driveFiles: drive.driveFiles,
      heavyEmails: gmail.large,
      promotionsEmails: gmail.promotions,
      spamEmails: gmail.spam,
      formatSize,
    });

    expect(result.plan).not.toBeNull();
    expect(result.plan!.items.length).toBeGreaterThan(0);
    for (const item of result.plan!.items) {
      expect(item.label.toLowerCase()).not.toContain(".pdf");
      expect(item.detail.toLowerCase()).not.toContain("pdf");
    }
  });

  it("builds a goal plan to reach 60% storage usage", () => {
    const quota = createDemoQuota();
    const drive = createDemoDriveAnalytics();
    const gmail = createDemoGmailPayload();
    const bytesNeeded = quota.used - quota.limit * 0.6;

    const result = generateDemoAiAgentPlan("Get me under 60% safely", {
      usedPercentage: 86,
      totalUsed: quota.used,
      totalLimit: quota.limit,
      duplicateFiles: drive.duplicateFiles,
      driveFiles: drive.driveFiles,
      heavyEmails: gmail.large,
      promotionsEmails: gmail.promotions,
      spamEmails: gmail.spam,
      formatSize,
    });

    expect(result.plan).not.toBeNull();
    expect(result.plan!.estimatedBytes).toBeGreaterThanOrEqual(bytesNeeded);
  });
});
