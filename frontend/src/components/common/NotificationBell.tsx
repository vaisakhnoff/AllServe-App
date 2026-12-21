"use client";

import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { notificationService } from "@/services/notification";
import { messagingService } from "@/services/messaging";
import { Notification } from "@/types/notification.types";
import { useSocket } from "@/hooks/useSocket";
import { getErrorMessage } from "@/utils/errorHandler";
import toast from "react-hot-toast";

export function NotificationBell({ role }: { role?: string | null }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [chatUnread, setChatUnread] = useState(0);
  const { on } = useSocket(role || undefined);

  const load = useCallback(async () => {
    try {
      const [listResponse, countResponse, chatResponse] = await Promise.all([notificationService.list(), notificationService.unreadCount(), messagingService.getUnreadCount()]);
      setItems(listResponse.data.data.items || []);
      setUnread(countResponse.data.data.count || 0);
      setChatUnread(chatResponse.data.data.count || 0);
    } catch (error) {
      toast.error(getErrorMessage(error) || "Unable to load notifications");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => on("notification:new", () => { void load(); }), [on, load]);
  useEffect(() => on("message:notification", () => setChatUnread((value) => value + 1)), [on]);

  const read = async (notification: Notification) => {
    if (!notification.isRead) {
      try { await notificationService.markRead(notification._id); await load(); } catch { /* keep dropdown usable */ }
    }
  };

  return (
    <div className="relative">
      <button type="button" aria-label="Notifications" onClick={() => setOpen((value) => !value)} className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-600 shadow-sm hover:bg-slate-50">
        <Bell size={17} />
        {unread + chatUnread > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#00B761] px-1 text-[10px] font-bold text-white ring-2 ring-white">{unread + chatUnread > 99 ? "99+" : unread + chatUnread}</span>}
      </button>
      {open && <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><p className="text-sm font-black text-slate-900">Notifications</p><button type="button" onClick={async () => { await notificationService.markAllRead(); await load(); }} className="inline-flex items-center gap-1 text-[11px] font-bold text-[#00B761]"><CheckCheck size={13} /> Mark all read</button></div>
        <div className="max-h-80 overflow-y-auto">
          {items.length === 0 ? <p className="p-6 text-center text-xs text-slate-500">No notifications</p> : items.map((item) => <Link key={item._id} href={item.link || "#"} onClick={() => void read(item)} className={`block border-b border-slate-50 px-4 py-3 hover:bg-slate-50 ${item.isRead ? "" : "bg-emerald-50/40"}`}><p className="text-xs font-bold text-slate-900">{item.title}</p><p className="mt-1 text-xs leading-relaxed text-slate-600">{item.body}</p><p className="mt-1 text-[10px] text-slate-400">{new Date(item.createdAt).toLocaleDateString("en-IN")}</p></Link>)}
        </div>
      </div>}
    </div>
  );
}
