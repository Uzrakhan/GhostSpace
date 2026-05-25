"use client";

import { useState, useRef, useCallback } from "react";

type Tab = "large" | "promotions" | "spam";

interface Email {
    id: string;
    subject: string;
    from: string;
    date: string;
    size: number;
}


interface DeleteAction {
    emails: Email[];
    source: Tab;
}

const MAX_EMAILS = 40;
const PAGE_SIZE = 10;

export function useEmailData(accessToken: string | undefined) {
    const queryCache = useRef<Map<string, Email[]>>(new Map());
    const emailCache = useRef<Map<string, Email>>(new Map());

    const [heavyEmails, setHeavyEmails] = useState<Email[]>([]);
    const [promotionsEmails, setPromotionsEmails] = useState<Email[]>([]);
    const [spamEmails, setSpamEmails] = useState<Email[]>([]);
    const [deleteHistory, setDeleteHistory] = useState<DeleteAction[]>([]);
    const [activeTab, setActiveTab] = useState<Tab>("large");
    const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
    const [page, setPage] = useState(1);
    const [loadingLarge, setLoadingLarge] = useState(true);
    const [loadingPromotions, setLoadingPromotions] = useState(true);
    const [loadingSpam, setLoadingSpam] = useState(true);

    const fetchEmailsByQuery = useCallback(async (query: string): Promise<Email[]> => {
        if (!accessToken) return [];
        if (queryCache.current.has(query)) return queryCache.current.get(query)!;

        let allMessages: any[] = [];
        let pageToken: string | null = null;

        while (allMessages.length < MAX_EMAILS) {
            let listResponse: Response;
            listResponse = await fetch(
                `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(query)}&maxResults=20&pageToken=${pageToken || ""}`,
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                }
            );
            const data = await listResponse.json();
            allMessages = [...allMessages, ...(data.messages || [])];
            pageToken = data.nextPageToken;
            if (!pageToken || allMessages.length >= MAX_EMAILS) break;
        }

        const results: Email[] = [];

        for(let i = 0; i < allMessages.length; i += 5) {
            const batch = allMessages.slice(i, i + 5);
            const batchResults = await Promise.all(
                batch.map(async (msg) => {
                    let emailResponse: Response;
                    emailResponse = await fetch(
                        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}`,
                        {
                            headers: {
                                Authorization: `Bearer ${accessToken}`
                            }
                        }
                    );
                    if (!emailResponse.ok) return null
                    const emailData = await emailResponse.json();
                    if(!emailData.payload?.headers) return null;

                    const headers = emailData.payload.headers;
                    const fromRaw = headers.find((h: any) => h.name === "From")?.value || "Unknown";

                    const from = fromRaw.split("<")[0].trim()
                    const rawSubject = headers.find((h: any) => h.name === "Subject")?.value;

                    const subject = rawSubject?.trim() || `Email from ${from}`;

                    const dateRaw = headers.find((h: any) => h.name === "Date")?.value || "";
                    const date = new Date(dateRaw).toLocaleDateString();
                    const size = emailData.sizeEstimate || 0

                    return {
                        id: msg.id,
                        subject,
                        from,
                        date,
                        size
                    }
                })
            );

            const valid = batchResults.filter(Boolean) as Email[];
            valid.forEach((email) => emailCache.current.set(email.id, email));
            results.push(...valid);
            await new Promise((resolve) => setTimeout(resolve, 250))
        }

        queryCache.current.set(query, results);
        return results;
    }, [accessToken]);


    const fetchAll = useCallback(async () => {
        queryCache.current.clear()
        emailCache.current.clear()
        setLoadingLarge(true)
        setLoadingPromotions(true)
        setLoadingSpam(true)

        const [large, promotions, spam] = await Promise.all([
            fetchEmailsByQuery("has:attachment larger:1M"),
            fetchEmailsByQuery("category:promotions"),
            fetchEmailsByQuery("in:spam"),
        ]);

        setHeavyEmails(large)
        setPromotionsEmails(promotions)
        setSpamEmails(spam)
        setLoadingLarge(false)
        setLoadingPromotions(false)
        setLoadingSpam(false)

        return {
            large,
            promotions,
            spam
        }
    }, [fetchEmailsByQuery]);

    const toggleSelect = useCallback((id: string) => {
        setSelectedEmails((prev) => prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id])
    },[]);

    const currentEmails = activeTab === "large" ? heavyEmails
        : activeTab === "promotions" ? promotionsEmails
        : spamEmails;

    
        const handleDelete = useCallback(async (showToast: (msg: string) => void) => {
            if(!accessToken || selectedEmails.length === 0) {
                showToast("No emails selected")
                return;
            }

            const confirmed = confirm(`Move ${selectedEmails.length} emails to trash?`);
            if (!confirmed) return;

            const deletedEmails = currentEmails.filter((e) => selectedEmails.includes(e.id));

            setDeleteHistory((prev) => 
            [...prev, { emails: deletedEmails, source: activeTab }]
            );

            await Promise.all(
                selectedEmails.map((id) => 
                    fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}/trash`,
                        {
                            method: "POST",
                            headers: {
                                Authorization: `Bearer ${accessToken}`
                            }
                        }
                    )
                )
            );

            showToast(`${selectedEmails.length} emails moved to trash`);

            const removeDeleted = (prev: Email[]) => prev.filter((e) => !selectedEmails.includes(e.id));
            setHeavyEmails(removeDeleted)
            setPromotionsEmails(removeDeleted)
            setSpamEmails(removeDeleted);
            setSelectedEmails([]);
        },[accessToken, selectedEmails, currentEmails, activeTab]);


        const handleUndo = useCallback((showToast: (msg: string) => void) => {
            if(deleteHistory.length === 0) return;
            const lastAction = deleteHistory[deleteHistory.length - 1];
            setDeleteHistory((prev) => prev.slice(0, -1));

            if(lastAction.source === "large") {
                setHeavyEmails((prev) => 
                    [...lastAction.emails, ...prev]
                )
            }else if (lastAction.source === "promotions") {
                setPromotionsEmails((prev) => 
                    [...lastAction.emails, ...prev]
                )
            } else {
                setSpamEmails((prev) => [...lastAction.emails, ...prev]);

                showToast("Restored deleted emails")
            }
        },[deleteHistory]);


        const isLoading = 
            activeTab === "large" ? loadingLarge
            : activeTab === "promotions" ?loadingPromotions
            : loadingSpam;

        const paginatedEmails = currentEmails.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

        const totalSize = heavyEmails.reduce((sum, e) => sum + e.size, 0);

        const spamSize = spamEmails.reduce((sum, e) => sum + e.size, 0);
        const promotionsSize = promotionsEmails.reduce((sum, e) => sum + e.size, 0);

        const sortedEmails = [...heavyEmails].sort((a,b) => b.size - a.size)


        return {
            heavyEmails,
            promotionsEmails,
            spamEmails,
            currentEmails,
            paginatedEmails,
            sortedEmails,
            totalSize,
            spamSize,
            promotionsSize,
            activeTab,
            setActiveTab,
            selectedEmails,
            setSelectedEmails,
            page,
            setPage,
            PAGE_SIZE,
            isLoading,
            loadingLarge,
            loadingPromotions,
            loadingSpam,
            deleteHistory,
            toggleSelect,
            handleDelete,
            handleUndo,
            fetchAll,
            emailCache
        }
}