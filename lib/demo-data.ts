import type {
  AICleanupItem,
  AICleanupPlan,
  CleanupCategory,
  DriveAnalytics,
  DriveFileItem,
  DuplicateGroup,
  EmailLabel,
  EmailSummary,
  MailStats,
  StorageQuota,
} from "@/lib/types";

const MB = 1024 * 1024;
const GB = 1024 * MB;

function daysAgo(days: number): { date: string; isoDate: string } {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return {
    date: d.toLocaleDateString(),
    isoDate: d.toISOString(),
  };
}

export function createDemoQuota(): StorageQuota {
  return {
    used: Math.round(12.84 * GB),
    limit: 15 * GB,
    usageInDrive: Math.round(6.48 * GB),
    usageInDriveTrash: Math.round(380 * MB),
  };
}

export function createDemoDriveAnalytics(): DriveAnalytics {
  const files: DriveFileItem[] = [
    {
      id: "demo-drv-1",
      name: "Tokyo_Trip_4K_Raw.mov",
      size: Math.round(1.85 * GB),
      mimeType: "video/quicktime",
      createdTime: daysAgo(410).isoDate,
      modifiedTime: daysAgo(410).isoDate,
      md5Checksum: "9a3f8c21d1b0e7f4a201",
    },
    {
      id: "demo-drv-2",
      name: "MacBook_2022_Backup.zip",
      size: Math.round(1.12 * GB),
      mimeType: "application/zip",
      createdTime: daysAgo(920).isoDate,
      modifiedTime: daysAgo(920).isoDate,
      md5Checksum: "4d8b19c0f3a12e887b12",
    },
    {
      id: "demo-drv-3",
      name: "Product_Demo_Recording_v3.mp4",
      size: Math.round(740 * MB),
      mimeType: "video/mp4",
      createdTime: daysAgo(180).isoDate,
      modifiedTime: daysAgo(180).isoDate,
      md5Checksum: "7e1c4a98b02d3f10a944",
    },
    // Exact MD5 duplicate pair #1 (renamed copy)
    {
      id: "demo-drv-4",
      name: "Wedding_Drone_Clip.mp4",
      size: Math.round(520 * MB),
      mimeType: "video/mp4",
      createdTime: daysAgo(520).isoDate,
      modifiedTime: daysAgo(520).isoDate,
      md5Checksum: "dup_md5_drone_001",
    },
    {
      id: "demo-drv-5",
      name: "Copy of Wedding_Drone_Clip_FINAL.mp4",
      size: Math.round(520 * MB),
      mimeType: "video/mp4",
      createdTime: daysAgo(518).isoDate,
      modifiedTime: daysAgo(518).isoDate,
      md5Checksum: "dup_md5_drone_001",
    },
    {
      id: "demo-drv-6",
      name: "Design_Assets_Archive_2023.rar",
      size: Math.round(480 * MB),
      mimeType: "application/x-rar-compressed",
      createdTime: daysAgo(840).isoDate,
      modifiedTime: daysAgo(840).isoDate,
      md5Checksum: "6b9f01e2c44a10f9d233",
    },
    // Exact MD5 duplicate pair #2
    {
      id: "demo-drv-7",
      name: "RAW_Photos_Export.zip",
      size: Math.round(310 * MB),
      mimeType: "application/zip",
      createdTime: daysAgo(620).isoDate,
      modifiedTime: daysAgo(620).isoDate,
      md5Checksum: "dup_md5_rawzip_002",
    },
    {
      id: "demo-drv-8",
      name: "RAW_Photos_Export (1).zip",
      size: Math.round(310 * MB),
      mimeType: "application/zip",
      createdTime: daysAgo(615).isoDate,
      modifiedTime: daysAgo(615).isoDate,
      md5Checksum: "dup_md5_rawzip_002",
    },
    // Exact MD5 duplicate triple #3 (renamed copies)
    {
      id: "demo-drv-9",
      name: "Q4_Investor_Pitch_Deck.pdf",
      size: Math.round(145 * MB),
      mimeType: "application/pdf",
      createdTime: daysAgo(310).isoDate,
      modifiedTime: daysAgo(310).isoDate,
      md5Checksum: "dup_md5_deck_003",
    },
    {
      id: "demo-drv-10",
      name: "Q4_Investor_Pitch_Deck_v2_FINAL.pdf",
      size: Math.round(145 * MB),
      mimeType: "application/pdf",
      createdTime: daysAgo(308).isoDate,
      modifiedTime: daysAgo(308).isoDate,
      md5Checksum: "dup_md5_deck_003",
    },
    {
      id: "demo-drv-11",
      name: "pitch-deck-backup-copy.pdf",
      size: Math.round(145 * MB),
      mimeType: "application/pdf",
      createdTime: daysAgo(290).isoDate,
      modifiedTime: daysAgo(290).isoDate,
      md5Checksum: "dup_md5_deck_003",
    },
    {
      id: "demo-drv-12",
      name: "System_Design_Whiteboard_Scan.pdf",
      size: Math.round(84 * MB),
      mimeType: "application/pdf",
      createdTime: daysAgo(760).isoDate,
      modifiedTime: daysAgo(760).isoDate,
      md5Checksum: "a1c2d3e4f50987654321",
    },
    {
      id: "demo-drv-13",
      name: "Conference_Keynote_ScreenRec.mp4",
      size: Math.round(195 * MB),
      mimeType: "video/mp4",
      createdTime: daysAgo(880).isoDate,
      modifiedTime: daysAgo(880).isoDate,
      md5Checksum: "f9e8d7c6b5a432109876",
    },
    {
      id: "demo-drv-14",
      name: "Portfolio_HighRes_Mockups.png",
      size: Math.round(62 * MB),
      mimeType: "image/png",
      createdTime: daysAgo(95).isoDate,
      modifiedTime: daysAgo(95).isoDate,
      md5Checksum: "11223344556677889900",
    },
  ];

  const sortedFiles = [...files].sort((a, b) => b.size - a.size);
  const largestDriveFiles = sortedFiles.slice(0, 10);
  const twoYearsAgoMs = Date.now() - 1000 * 60 * 60 * 24 * 365 * 2;

  const cleanupCandidates = sortedFiles
    .filter((file) => {
      const sizeMB = file.size / MB;
      const mime = file.mimeType.toLowerCase();
      const ts = new Date(file.modifiedTime || file.createdTime).getTime();
      return (
        sizeMB > 100 ||
        mime.includes("video") ||
        mime.includes("zip") ||
        mime.includes("rar") ||
        ts < twoYearsAgoMs
      );
    })
    .slice(0, 12);

  const buildCategory = (
    title: string,
    icon: string,
    catFiles: DriveFileItem[]
  ): CleanupCategory => ({
    title,
    icon,
    files: catFiles,
    totalSize: catFiles.reduce((sum, f) => sum + f.size, 0),
  });

  const cleanupCategories: CleanupCategory[] = [
    buildCategory(
      "Large Videos",
      "🎥",
      sortedFiles.filter((f) => f.mimeType.includes("video"))
    ),
    buildCategory(
      "Archives",
      "🗜️",
      sortedFiles.filter(
        (f) => f.mimeType.includes("zip") || f.mimeType.includes("rar")
      )
    ),
    buildCategory(
      "PDF Documents",
      "📄",
      sortedFiles.filter((f) => f.mimeType.includes("pdf"))
    ),
    buildCategory(
      "Old Files (2y+)",
      "🕒",
      sortedFiles.filter(
        (f) =>
          new Date(f.modifiedTime || f.createdTime).getTime() < twoYearsAgoMs
      )
    ),
  ];

  const dupMap = new Map<string, DriveFileItem[]>();
  for (const f of sortedFiles) {
    if (!f.md5Checksum) continue;
    const list = dupMap.get(f.md5Checksum) ?? [];
    list.push(f);
    dupMap.set(f.md5Checksum, list);
  }

  const duplicateFiles: DuplicateGroup[] = Array.from(dupMap.values())
    .filter((group) => group.length > 1)
    .map((group) => ({
      name: group[0].name,
      size: group[0].size,
      mimeType: group[0].mimeType,
      count: group.length,
      wastedSpace: group[0].size * (group.length - 1),
      matchType: "md5" as const,
      files: group,
    }))
    .sort((a, b) => b.wastedSpace - a.wastedSpace);

  const driveSize = sortedFiles.reduce((sum, f) => sum + f.size, 0);

  return {
    driveFiles: sortedFiles,
    largestDriveFiles,
    cleanupCandidates,
    cleanupCategories,
    duplicateFiles,
    driveSize,
  };
}

export interface DemoGmailPayload {
  large: EmailSummary[];
  promotions: EmailSummary[];
  spam: EmailSummary[];
  labels: EmailLabel[];
  stats: MailStats;
}

export function createDemoGmailPayload(): DemoGmailPayload {
  const makeEmail = (
    id: string,
    subject: string,
    from: string,
    fromEmail: string,
    daysOld: number,
    sizeMB: number
  ): EmailSummary => {
    const { date, isoDate } = daysAgo(daysOld);
    return {
      id,
      subject,
      from,
      fromEmail,
      date,
      isoDate,
      size: Math.round(sizeMB * MB),
    };
  };

  const large: EmailSummary[] = [
    makeEmail(
      "demo-msg-l1",
      "Final Brand Guidelines + Raw Video Cuts (Attachments)",
      "WeTransfer",
      "noreply@wetransfer.com",
      45,
      24.6
    ),
    makeEmail(
      "demo-msg-l2",
      "Q3 Design Sprint Export — High-Res Prototypes.zip",
      "Figma Notifications",
      "notifications@figma.com",
      62,
      19.4
    ),
    makeEmail(
      "demo-msg-l3",
      "Re: Conference Talk Slides + Demo Video",
      "Alex Rivera",
      "alex.rivera@acme-studio.io",
      110,
      17.8
    ),
    makeEmail(
      "demo-msg-l4",
      "Your Creative Cloud Export Package is Ready",
      "Adobe Creative Cloud",
      "mail@adobe.com",
      135,
      15.2
    ),
    makeEmail(
      "demo-msg-l5",
      "Invoice Bundle + Tax Receipts 2024 (PDF Pack)",
      "Stripe Billing",
      "billing@stripe.com",
      190,
      11.5
    ),
    makeEmail(
      "demo-msg-l6",
      "Shared Folder Archive: Marketing Stills",
      "Dropbox",
      "no-reply@dropbox.com",
      240,
      9.8
    ),
    makeEmail(
      "demo-msg-l7",
      "Weekly Screen Recording Digest + Clips",
      "Loom",
      "digest@loom.com",
      78,
      8.9
    ),
    makeEmail(
      "demo-msg-l8",
      "Re: Updated Pitch Deck with Embedded Animations",
      "Maya Chen",
      "maya@acme-studio.io",
      25,
      7.4
    ),
    makeEmail(
      "demo-msg-l9",
      "Full Course Slides & Project Files Download",
      "Coursera",
      "courses@coursera.org",
      210,
      6.6
    ),
    makeEmail(
      "demo-msg-l10",
      "Annual Architecture Diagrams Backup",
      "Notion",
      "notify@notion.so",
      160,
      4.3
    ),
    makeEmail(
      "demo-msg-l11",
      "GitHub Release Artifact Build Logs",
      "GitHub",
      "notifications@github.com",
      95,
      3.1
    ),
    makeEmail(
      "demo-msg-l12",
      "Signed Lease Agreement + Property Photos",
      "DocuSign",
      "dse@docusign.net",
      320,
      5.8
    ),
  ];

  const promotions: EmailSummary[] = [
    makeEmail(
      "demo-msg-p1",
      "Flash Sale: Up to 60% Off Tech Essentials Today Only",
      "Amazon Deals",
      "deals@amazon.com",
      42,
      1.8
    ),
    makeEmail(
      "demo-msg-p2",
      "Prime Early Access Picks Curated for You",
      "Amazon Deals",
      "deals@amazon.com",
      75,
      1.6
    ),
    makeEmail(
      "demo-msg-p3",
      "Your Weekend Wishlist Items Just Dropped in Price",
      "Amazon Deals",
      "deals@amazon.com",
      12,
      1.4
    ),
    makeEmail(
      "demo-msg-p4",
      "40% Off Your Next 3 Rides + Uber Eats Pass",
      "Uber",
      "uber@uber.com",
      58,
      1.2
    ),
    makeEmail(
      "demo-msg-p5",
      "New Restaurants Delivered Free Near You",
      "Uber",
      "uber@uber.com",
      19,
      1.1
    ),
    makeEmail(
      "demo-msg-p6",
      "Master System Design & Distributed Systems — $9.99",
      "Udemy",
      "promo@udemy.com",
      88,
      1.5
    ),
    makeEmail(
      "demo-msg-p7",
      "Last Chance: 24-Hour Course Sale Ends Tonight",
      "Udemy",
      "promo@udemy.com",
      115,
      1.4
    ),
    makeEmail(
      "demo-msg-p8",
      "Top Stays in Kyoto & Lisbon for Spring Travel",
      "Airbnb",
      "discover@airbnb.com",
      64,
      2.1
    ),
    makeEmail(
      "demo-msg-p9",
      "Weekly Tech Jobs & Recruiter Highlights",
      "LinkedIn",
      "jobalerts@linkedin.com",
      51,
      0.9
    ),
    makeEmail(
      "demo-msg-p10",
      "30 People Viewed Your Profile This Week",
      "LinkedIn",
      "messages@linkedin.com",
      8,
      0.8
    ),
    makeEmail(
      "demo-msg-p11",
      "Best Buy Member Deals: Monitors & Keyboards",
      "Best Buy",
      "offers@bestbuy.com",
      102,
      1.7
    ),
  ];

  const spam: EmailSummary[] = [
    makeEmail(
      "demo-msg-s1",
      "URGENT: Claim Your Unclaimed $5,000 Gift Voucher Now!",
      "Prize Desk",
      "winner@promo-prizes-now.biz",
      18,
      0.9
    ),
    makeEmail(
      "demo-msg-s2",
      "Exclusive Token Airdrop — Connect Wallet Before Midnight",
      "Airdrop Alert",
      "bot@crypto-airdrop-alerts.xyz",
      29,
      0.7
    ),
    makeEmail(
      "demo-msg-s3",
      "Final Notice: Confirm Your Reward Shipment",
      "Prize Desk",
      "winner@promo-prizes-now.biz",
      44,
      0.8
    ),
    makeEmail(
      "demo-msg-s4",
      "10x Guaranteed Passive Income Strategy PDF Inside",
      "Fast Wealth",
      "alerts@mega-lottery-claim.net",
      63,
      1.3
    ),
  ];

  const labels: EmailLabel[] = [
    { id: "INBOX", name: "INBOX" },
    { id: "SENT", name: "SENT" },
    { id: "DRAFT", name: "DRAFT" },
    { id: "SPAM", name: "SPAM" },
    { id: "TRASH", name: "TRASH" },
    { id: "CATEGORY_PROMOTIONS", name: "CATEGORY_PROMOTIONS" },
    { id: "CATEGORY_SOCIAL", name: "CATEGORY_SOCIAL" },
    { id: "CATEGORY_UPDATES", name: "CATEGORY_UPDATES" },
  ];

  const stats: MailStats = {
    inbox: 1240,
    promotions: 4820,
    social: 1650,
    spam: 194,
  };

  return { large, promotions, spam, labels, stats };
}

export interface DemoEmailDetail {
  id: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  body: string;
  size: number;
  attachments: Array<{
    filename: string;
    mimeType: string;
    size: number;
    attachmentId: string;
    partId: string;
  }>;
}

export function getDemoEmailDetail(id: string): DemoEmailDetail | null {
  const { large, promotions, spam } = createDemoGmailPayload();
  const match = [...large, ...promotions, ...spam].find((m) => m.id === id);
  if (!match) return null;

  const isLarge = match.size > 2 * MB;
  return {
    id: match.id,
    subject: match.subject,
    from: `${match.from} <${match.fromEmail}>`,
    to: "demo.user@ghostspace.app",
    date: new Date(match.isoDate).toLocaleString(),
    size: match.size,
    body: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; color: #e4e4e7;">
        <p style="color:#71717a; font-size:11px; text-transform:uppercase; letter-spacing:0.15em;">GhostSpace Demo Sandbox Message</p>
        <h2 style="color:#ffffff; margin-top:8px;">${match.subject}</h2>
        <p>Hi there,</p>
        <p>This is a simulated email preview inside <strong>GhostSpace Demo Mode</strong> so you can test the sandboxed HTML/Text viewer, attachment inspection, and reversible Trash workflow without connecting a personal Google account.</p>
        ${
          isLarge
            ? `<p>This message includes a large simulated attachment consuming roughly <strong>${(match.size / MB).toFixed(1)} MB</strong> of Gmail storage quota.</p>`
            : `<p>Promotional and marketing emails like this accumulate silently across thousands of messages.</p>`
        }
        <p style="color:#a1a1aa; margin-top:24px;">— ${match.from}</p>
      </div>
    `,
    attachments: isLarge
      ? [
          {
            filename: `${match.from.replace(/\s+/g, "_")}_Archive_Sample.pdf`,
            mimeType: "application/pdf",
            size: Math.round(match.size * 0.92),
            attachmentId: `demo-att-${match.id}`,
            partId: "2",
          },
        ]
      : [],
  };
}

export function generateDemoAiResponse(
  question: string,
  context: {
    usedPercentage: number;
    totalUsed: number;
    totalLimit: number;
    driveSize: number;
    heavyEmailSize: number;
    promotionsSize: number;
    spamSize: number;
    duplicateSize: number;
    topSenders: Array<{ domain: string; count: number; totalSize: number }>;
    largestFiles: DriveFileItem[];
    formatSize: (bytes: number) => string;
  }
): string {
  const q = question.toLowerCase();
  const {
    usedPercentage,
    totalUsed,
    totalLimit,
    heavyEmailSize,
    promotionsSize,
    spamSize,
    duplicateSize,
    topSenders,
    largestFiles,
    formatSize,
  } = context;

  const target60Bytes = totalLimit * 0.6;
  const toFreeFor60 = Math.max(0, totalUsed - target60Bytes);
  const topSender = topSenders[0];
  const biggestFile = largestFiles[0];

  if (q.includes("sender") || q.includes("who")) {
    if (topSenders.length === 0) {
      return "Your scanned inbox is currently clean — no heavy senders remaining!";
    }
    const list = topSenders
      .slice(0, 4)
      .map(
        (s, i) =>
          `${i + 1}. **${s.domain}** — ${formatSize(s.totalSize)} (${s.count} email${s.count !== 1 ? "s" : ""})`
      )
      .join("\n");
    return `Here are the top space-consuming senders in your current scan:\n\n${list}\n\nQuick win: Use the **Sender Breakdown** panel below to trash all scanned emails from ${topSender.domain} in one click.`;
  }

  if (q.includes("60%") || q.includes("goal") || q.includes("reach")) {
    if (toFreeFor60 === 0) {
      return `You've already hit your 60% goal! You're currently at **${usedPercentage}%** (${formatSize(totalUsed)} of ${formatSize(totalLimit)}).`;
    }
    return `You're at **${usedPercentage}%** (${formatSize(totalUsed)} / ${formatSize(totalLimit)}). To reach 60%, you need to free **${formatSize(toFreeFor60)}**.\n\nFastest 3-step plan:\n• Remove exact MD5 Drive duplicates to recover **${formatSize(duplicateSize)}** with zero data loss.\n• Trash your largest Drive video/archive${biggestFile ? ` (${biggestFile.name} — ${formatSize(biggestFile.size)})` : ""}.\n• Run **Bulk Cleanup** on Promotions (${formatSize(promotionsSize)}) + Spam (${formatSize(spamSize)}) and review heavy attachments (${formatSize(heavyEmailSize)}).`;
  }

  if (q.includes("safe") || q.includes("delete")) {
    return `Lowest-risk cleanup actions right now (all reversible for 30 days in Trash):\n\n• **Exact MD5 Duplicate Drive Files:** ${formatSize(duplicateSize)} of identical copies you can safely remove.\n• **Spam Folder:** ${formatSize(spamSize)} — zero risk.\n• **Old Promotions (30d+):** ${formatSize(promotionsSize)} total in Promotions.\n\nStart with the green **Safe** bulk cleanup cards in Storage Goal, then review duplicates in Google Drive.`;
  }

  return `Your account is at **${usedPercentage}%** (${formatSize(totalUsed)} of ${formatSize(totalLimit)}).\n\nBiggest drivers right now:\n• **Google Drive:** ${formatSize(context.driveSize)}${biggestFile ? ` — led by ${biggestFile.name} (${formatSize(biggestFile.size)})` : ""}\n• **Exact MD5 Duplicates:** ${formatSize(duplicateSize)} wasted across identical copies\n• **Heavy Email Attachments:** ${formatSize(heavyEmailSize)}${topSender ? ` — top sender is ${topSender.domain} (${formatSize(topSender.totalSize)})` : ""}\n\nTry deleting a Drive file or running a Bulk Cleanup action above, then ask again to see live recalculated advice!`;
}

export function splitDuplicateGroup(group: DuplicateGroup): {
  original: DriveFileItem;
  extras: DriveFileItem[];
} {
  const scoreCopyPenalty = (name: string): number => {
    const n = name.toLowerCase();
    let penalty = 0;
    if (n.includes("copy")) penalty += 50;
    if (/\(\d+\)/.test(n)) penalty += 40;
    if (n.includes("backup")) penalty += 35;
    if (/_v\d+|final/.test(n)) penalty += 20;
    penalty += Math.min(30, n.length * 0.25);
    return penalty;
  };

  const sorted = [...group.files].sort((a, b) => {
    const diff = scoreCopyPenalty(a.name) - scoreCopyPenalty(b.name);
    if (Math.abs(diff) > 1) return diff;
    const ta = new Date(a.createdTime || 0).getTime();
    const tb = new Date(b.createdTime || 0).getTime();
    return ta - tb;
  });

  return {
    original: sorted[0],
    extras: sorted.slice(1),
  };
}

export function generateDemoAiAgentPlan(
  question: string,
  context: {
    usedPercentage: number;
    totalUsed: number;
    totalLimit: number;
    duplicateFiles: DuplicateGroup[];
    driveFiles: DriveFileItem[];
    heavyEmails: EmailSummary[];
    promotionsEmails: EmailSummary[];
    spamEmails: EmailSummary[];
    formatSize: (bytes: number) => string;
  }
): { message: string; plan: AICleanupPlan | null } {
  const q = question.toLowerCase();
  const excludePdf =
    q.includes("no pdf") ||
    q.includes("without pdf") ||
    q.includes("keep pdf") ||
    q.includes("touching pdf");
  const excludeWork =
    q.includes("without work") ||
    q.includes("no work") ||
    q.includes("keep work");

  const items: AICleanupItem[] = [];
  const addedIds = new Set<string>();

  const addItem = (item: AICleanupItem) => {
    if (addedIds.has(`${item.kind}:${item.id}`)) return;
    if (
      excludePdf &&
      (item.label.toLowerCase().includes(".pdf") ||
        item.detail.toLowerCase().includes("pdf"))
    ) {
      return;
    }
    if (
      excludeWork &&
      (item.detail.toLowerCase().includes("acme-studio") ||
        item.label.toLowerCase().includes("pitch") ||
        item.label.toLowerCase().includes("invoice"))
    ) {
      return;
    }
    addedIds.add(`${item.kind}:${item.id}`);
    items.push(item);
  };

  const duplicateExtraIds = new Set<string>();
  const duplicateExtrasList: Array<{
    file: DriveFileItem;
    originalName: string;
  }> = [];

  for (const group of context.duplicateFiles) {
    const { original, extras } = splitDuplicateGroup(group);
    for (const ex of extras) {
      duplicateExtraIds.add(ex.id);
      duplicateExtrasList.push({ file: ex, originalName: original.name });
    }
  }

  // Case 1: Specific sender cleanup
  if (q.includes("sender") || q.includes("wetransfer") || q.includes("figma") || q.includes("amazon")) {
    const allMail = [
      ...context.heavyEmails,
      ...context.promotionsEmails,
      ...context.spamEmails,
    ];
    const domainTotals = new Map<string, { size: number; emails: EmailSummary[] }>();
    for (const e of allMail) {
      const m = (e.fromEmail || e.from).match(/@([\w.-]+)/);
      const domain = m ? m[1].toLowerCase() : e.from.toLowerCase();
      const entry = domainTotals.get(domain) ?? { size: 0, emails: [] };
      entry.size += e.size;
      entry.emails.push(e);
      domainTotals.set(domain, entry);
    }

    const explicitDomain = Array.from(domainTotals.keys()).find((d) =>
      q.includes(d.split(".")[0])
    );
    const ranked = Array.from(domainTotals.entries()).sort(
      (a, b) => b[1].size - a[1].size
    );
    const target = explicitDomain
      ? [explicitDomain, domainTotals.get(explicitDomain)!] as const
      : ranked[0];

    if (target && target[1].emails.length > 0) {
      const [domain, data] = target;
      for (const e of data.emails.slice(0, 12)) {
        addItem({
          id: e.id,
          kind: "gmail",
          label: e.subject,
          detail: `${e.fromEmail} · ${e.date}`,
          size: e.size,
          risk: "low",
          reason: `Top space-consuming sender (${domain})`,
        });
      }
      const estimatedBytes = items.reduce((s, i) => s + i.size, 0);
      return {
        message: `Found ${items.length} scanned email${items.length !== 1 ? "s" : ""} from **${domain}** consuming **${context.formatSize(estimatedBytes)}**. Review and approve below to move them to 30-day Gmail Trash.`,
        plan: {
          title: `Clean emails from ${domain}`,
          summary: `Targets ${items.length} messages from your heaviest sender domain.`,
          riskLevel: "low",
          estimatedBytes,
          items,
        },
      };
    }
  }

  // Case 2: Dupes + Promos / Safe sweep / Target 60% / Free X GB
  const want60 = q.includes("60%") || q.includes("goal") || q.includes("under");
  const wantDupes =
    q.includes("dupe") ||
    q.includes("duplicate") ||
    q.includes("safe") ||
    want60 ||
    q.includes("free") ||
    q.includes("clean");
  const wantPromos =
    q.includes("promo") ||
    q.includes("spam") ||
    q.includes("safe") ||
    want60 ||
    q.includes("free") ||
    q.includes("clean");

  if (wantDupes) {
    for (const { file, originalName } of duplicateExtrasList) {
      addItem({
        id: file.id,
        kind: "drive",
        label: file.name,
        detail: `Exact MD5 copy of ${originalName}`,
        size: file.size,
        risk: "zero",
        reason: "Byte-identical duplicate — original copy kept safely",
      });
    }
  }

  if (wantPromos) {
    for (const e of context.spamEmails.slice(0, 6)) {
      addItem({
        id: e.id,
        kind: "gmail",
        label: e.subject,
        detail: `Spam · ${e.fromEmail}`,
        size: e.size,
        risk: "zero",
        reason: "Junk spam message",
      });
    }

    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const oldPromos = context.promotionsEmails.filter(
      (e) => new Date(e.isoDate || e.date).getTime() < thirtyDaysAgo
    );
    for (const e of oldPromos.slice(0, 8)) {
      addItem({
        id: e.id,
        kind: "gmail",
        label: e.subject,
        detail: `Promo (30d+) · ${e.fromEmail}`,
        size: e.size,
        risk: "low",
        reason: "Promotional email older than 30 days",
      });
    }
  }

  // If goal needs more bytes (e.g. "reach 60%" or "free 2 GB"), add biggest old Drive archives/videos
  const targetBytes = want60
    ? Math.max(0, context.totalUsed - context.totalLimit * 0.6)
    : q.includes("2 gb") || q.includes("2gb")
    ? 2 * GB
    : 0;

  let currentPlanBytes = items.reduce((s, i) => s + i.size, 0);
  if (targetBytes > currentPlanBytes) {
    const driveCandidates = context.driveFiles
      .filter((f) => !duplicateExtraIds.has(f.id))
      .sort((a, b) => b.size - a.size);

    for (const f of driveCandidates) {
      if (currentPlanBytes >= targetBytes) break;
      const before = items.length;
      addItem({
        id: f.id,
        kind: "drive",
        label: f.name,
        detail: `Google Drive · ${f.mimeType.split("/")[1] || "file"}`,
        size: f.size,
        risk: "review",
        reason: "Large older Drive file needed to hit your storage target",
      });
      if (items.length > before) {
        currentPlanBytes += f.size;
      }
    }
  }

  if (items.length === 0) {
    return {
      message:
        "Your scanned Drive duplicates, spam, and old promotions are already clean! Try resetting Demo Mode or exploring Drive files manually.",
      plan: null,
    };
  }

  const estimatedBytes = items.reduce((s, i) => s + i.size, 0);
  const hasReview = items.some((i) => i.risk === "review");
  const hasLow = items.some((i) => i.risk === "low");

  return {
    message: `I built an executable plan that recovers **${context.formatSize(estimatedBytes)}** across **${items.length} items**${excludePdf ? " (excluding all PDFs)" : ""}. Uncheck anything you want to keep, then approve to move the rest to 30-day Trash.`,
    plan: {
      title: want60
        ? "Reach 60% Storage Goal"
        : excludePdf
        ? "Safe Cleanup (PDFs Protected)"
        : "Zero-Risk Quick Win Sweep",
      summary: `Reclaims ${context.formatSize(estimatedBytes)} across Drive & Gmail.`,
      riskLevel: hasReview ? "moderate" : hasLow ? "low" : "zero",
      estimatedBytes,
      items,
    },
  };
}
