import type { EmailSummary } from "@/lib/types";

export interface SenderRow {
  domain: string;
  displayName: string;
  count: number;
  totalSize: number;
  ids: string[];
  source: "large" | "promotions" | "spam" | "mixed";
}

export function extractSenderRows(
  heavyEmails: EmailSummary[],
  promotionsEmails: EmailSummary[],
  spamEmails: EmailSummary[]
): SenderRow[] {
  const map = new Map<string, SenderRow>();
  const seenEmailIds = new Set<string>();

  const processEmails = (
    emails: EmailSummary[],
    source: "large" | "promotions" | "spam"
  ) => {
    for (const email of emails) {
      if (seenEmailIds.has(email.id)) continue;
      seenEmailIds.add(email.id);

      const raw = email.fromEmail || email.from || "unknown";
      const emailMatch = raw.match(/@([\w.-]+)/);
      const domain = emailMatch
        ? emailMatch[1].toLowerCase()
        : raw.toLowerCase().slice(0, 28);

      const existing = map.get(domain);
      if (existing) {
        existing.count += 1;
        existing.totalSize += email.size;
        existing.ids.push(email.id);
        if (existing.source !== source) existing.source = "mixed";
      } else {
        map.set(domain, {
          domain,
          displayName: domain.replace(
            /^(mail\.|newsletter\.|noreply\.|notifications?\.)/,
            ""
          ),
          count: 1,
          totalSize: email.size,
          ids: [email.id],
          source,
        });
      }
    }
  };

  processEmails(heavyEmails, "large");
  processEmails(promotionsEmails, "promotions");
  processEmails(spamEmails, "spam");

  return [...map.values()].sort((a, b) => b.totalSize - a.totalSize);
}
