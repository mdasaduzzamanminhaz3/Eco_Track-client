import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import authApiClient from "../../services/auth-api-client";
import { asList } from "../../services/api-utils";
import { PageHeader } from "../../components/ui/PageHeader";
import { Ic } from "../../components/ui/Icons";
import { SkeletonRows } from "../../components/ui/Skeleton";

const TYPE_ICONS = {
  NEW_REQUEST: "package",
  REQUEST_ACCEPTED: "check",
  REQUEST_CANCELLED: "x",
  POINTS_EARNED: "trophy",
  NEW_MESSAGE: "chat",
};

function formatTime(notification) {
  if (notification.time) return notification.time;
  // Coalesced chat notifications bump updated_at on each new message.
  const raw = notification.updated_at || notification.created_at;
  if (!raw) return "";
  const date = new Date(raw);
  const diffMinutes = Math.floor((Date.now() - date) / 60000);
  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString("en-US", { day: "numeric", month: "short" });
}

export function Notifs({ setPage }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const loadNotifications = useCallback(
    () =>
      authApiClient
        .get("notifications/")
        .then((res) => asList(res.data)),
    [],
  );

  const refreshNotifications = useCallback(async () => {
    try {
      setNotifications(await loadNotifications());
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  }, [loadNotifications]);

  useEffect(() => {
    let active = true;
    loadNotifications()
      .then((data) => {
        if (active) {
          setNotifications(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setLoadFailed(true);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [loadNotifications]);

  const markAllRead = async () => {
    setMarking(true);
    try {
      await authApiClient.patch("notifications/mark_all_as_read/");
      await refreshNotifications();
    } catch (error) {
      console.error("Error marking notifications as read:", error);
    } finally {
      setMarking(false);
    }
  };

  const openNotification = async (notification) => {
    if (!notification.is_read) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notification.id ? { ...n, is_read: true } : n)),
      );
      try {
        await authApiClient.patch(`notifications/${notification.id}/mark_as_read/`);
      } catch (error) {
        console.error("Error marking notification as read:", error);
      }
    }
    if (!setPage) return;
    if (
      notification.notification_type === "NEW_MESSAGE" ||
      notification.notification_type === "REQUEST_ACCEPTED"
    ) {
      setPage("chat");
    } else if (notification.notification_type === "POINTS_EARNED") {
      setPage("overview");
    } else if (notification.notification_type === "NEW_REQUEST") {
      setPage("recycler-overview");
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6 lg:p-7">
      <PageHeader
        title="Notifications"
        eyebrow="Account"
        subtitle={loading ? "Loading…" : `${unreadCount} unread`}
        action={
          <button
            type="button"
            onClick={markAllRead}
            disabled={marking || unreadCount === 0}
            className="btn-outline px-4 py-2 text-[13px]"
          >
            {marking ? "Marking…" : "Mark all read"}
          </button>
        }
      />

      {loading ? (
        <SkeletonRows rows={6} label="Loading notifications" />
      ) : loadFailed ? (
        <div className="border border-line bg-surface px-4 py-8 text-center">
          <p className="text-sm text-muted" role="alert">
            Could not load notifications. Check your connection.
          </p>
          <button
            type="button"
            onClick={() => {
              setLoadFailed(false);
              setLoading(true);
              refreshNotifications();
            }}
            className="btn-outline mt-3 px-4"
          >
            Try again
          </button>
        </div>
      ) : notifications.length === 0 ? (
        <p className="border border-line bg-surface px-4 py-5 text-sm text-muted">
          Nothing here yet. Pickup updates and messages will show up in this list.
        </p>
      ) : (
        <ul className="ledger bg-surface px-4 sm:px-5">
          {notifications.map((n, i) => (
            <motion.li
              key={n.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i, 8) * 0.05, duration: 0.3, ease: "easeOut" }}
              className={`relative flex min-h-16 cursor-pointer gap-3.5 py-4 transition-colors hover:bg-soft/60 ${!n.is_read ? "before:absolute before:inset-y-0 before:-left-4 before:w-[3px] before:bg-accent sm:before:-left-5" : ""}`}
              onClick={() => openNotification(n)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openNotification(n);
                }
              }}
              aria-label={`${n.title}.${n.count > 1 ? ` ${n.count} messages.` : ""} ${n.is_read ? "" : "Unread. "}Activate to open.`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-line bg-canvas text-primary">
                <Ic n={TYPE_ICONS[n.notification_type] || "bell"} s={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <p className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-semibold break-words text-ink">
                    {n.title}
                    {n.count > 1 && (
                      <span
                        className="num inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-white"
                        aria-label={`${n.count} messages`}
                      >
                        {n.count > 99 ? "99+" : n.count}
                      </span>
                    )}
                  </p>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="num text-[11px] whitespace-nowrap text-muted">{formatTime(n)}</span>
                    {!n.is_read && (
                      <span className="h-2 w-2 rounded-[2px] bg-accent" aria-label="Unread" />
                    )}
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed break-words text-muted">{n.message}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
