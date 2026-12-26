import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { Ic } from "../../components/ui/Icons";
import { useAuthContext } from "../../hooks/useAuthContext";
import { useChatContext } from "../../hooks/useChatContext";
import authApiClient from "../../services/auth-api-client";
import { asList, getStoredTokens } from "../../services/api-utils";
import { WS_BASE_URL } from "../../services/api-config";
import { SkeletonBlock, SkeletonRegion } from "../../components/ui/Skeleton";
import { formatSchedule } from "../../services/schedule-utils";

/* Chat: conversation list + active conversation.
 *
 * The list is driven by ChatContext (per-user event stream), so a new
 * message re-orders the list, bolds the row and updates the preview the
 * instant it arrives — no navigation, no refresh. The open conversation
 * additionally holds its own room socket for sending, typing and read
 * receipts, with optimistic bubbles reconciled by client_id.
 */

function relativeTime(iso) {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  if (diff < 60_000) return "now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h`;
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { day: "numeric", month: "short" });
}

function dayLabel(iso) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], {
    day: "numeric",
    month: "long",
    year: d.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
  });
}

function clockTime(iso) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function initials(name) {
  return (name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

export function Chat() {
  const { user } = useAuthContext();
  const myId = user?.id || user?.pk || null;
  const {
    rooms,
    loadingRooms,
    typingRooms,
    markRoomRead,
    setActiveRoom,
    subscribe,
    refreshRooms,
  } = useChatContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const roomParam = searchParams.get("room");

  const [manualRoom, setManualRoom] = useState(null);
  const [showConversation, setShowConversation] = useState(Boolean(roomParam));
  const [msgsState, setMsgsState] = useState({ roomId: null, list: [] });
  const [input, setInput] = useState("");
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [showNewPill, setShowNewPill] = useState(false);
  const [socketReady, setSocketReady] = useState(false);

  const wsRef = useRef(null);
  const scrollRef = useRef(null);
  const typingTimerRef = useRef(null);
  const nearBottomRef = useRef(true);
  // Selection is derived: explicit tap wins, then the ?room= deep link,
  // then the most recent conversation (desktop default).
  const selectedRoom = manualRoom || roomParam || rooms[0]?.id || null;
  const msgs =
    String(msgsState.roomId) === String(selectedRoom) ? msgsState.list : [];
  const loadingMsgs = Boolean(selectedRoom) && msgsState.roomId !== selectedRoom;
  const setMsgs = useCallback(
    (updater) =>
      setMsgsState((prev) => ({
        roomId: selectedRoom,
        list:
          typeof updater === "function"
            ? updater(
                String(prev.roomId) === String(selectedRoom) ? prev.list : [],
              )
            : updater,
      })),
    [selectedRoom],
  );

  const selectedRoomRef = useRef(selectedRoom);
  const showConversationRef = useRef(showConversation);
  useEffect(() => {
    selectedRoomRef.current = selectedRoom;
    showConversationRef.current = showConversation;
  }, [selectedRoom, showConversation]);

  // Deep link / toast click (?page=chat&room=<id>) while already here:
  // adjust state during render, per React docs, instead of an effect.
  const [prevRoomParam, setPrevRoomParam] = useState(roomParam);
  if (roomParam !== prevRoomParam) {
    setPrevRoomParam(roomParam);
    if (roomParam) {
      setManualRoom(roomParam);
      setShowConversation(true);
    }
  }

  const currentRoom = useMemo(
    () => rooms.find((r) => String(r.id) === String(selectedRoom)) || null,
    [rooms, selectedRoom],
  );

  const scrollToBottom = useCallback((behavior = "smooth") => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior });
    setShowNewPill(false);
  }, []);

  const appendMessage = useCallback(
    (msg) => {
      setMsgs((prev) => {
        const byId = prev.findIndex((m) => String(m.id) === String(msg.id));
        if (byId >= 0) return prev;
        const byClient = msg.client_id
          ? prev.findIndex((m) => m.client_id === msg.client_id)
          : -1;
        if (byClient >= 0) {
          const next = [...prev];
          next[byClient] = { ...next[byClient], ...msg, status: "sent" };
          return next;
        }
        return [...prev, msg];
      });
      if (nearBottomRef.current) {
        requestAnimationFrame(() => scrollToBottom());
      } else if (String(msg.sender_id) !== String(myId)) {
        setShowNewPill(true);
      }
    },
    [myId, scrollToBottom, setMsgs],
  );

  // Live events from the global stream (also covers messages that
  // arrive while the room socket is reconnecting).
  useEffect(
    () =>
      subscribe((event) => {
        if (String(event.room_id) !== String(selectedRoomRef.current)) return;
        if (event.type === "chat.message" && event.message) {
          appendMessage({
            id: event.message.id,
            client_id: event.message.client_id,
            sender_id: event.message.sender_id,
            text: event.message.text,
            created_at: event.message.created_at,
            read_at: event.message.read_at,
            status: "sent",
          });
        } else if (
          event.type === "chat.read" &&
          String(event.reader_id) !== String(myId)
        ) {
          setMsgs((prev) =>
            prev.map((m) =>
              String(m.sender_id) === String(myId) && !m.read_at
                ? { ...m, read_at: event.read_at }
                : m,
            ),
          );
        } else if (
          event.type === "chat.typing" &&
          String(event.sender_id) !== String(myId)
        ) {
          setPartnerTyping(Boolean(event.typing));
        }
      }),
    [subscribe, appendMessage, myId, setMsgs],
  );

  // Conversation visible => it is the active room (suppresses toast,
  // auto-marks read). On mobile the list view is not "viewing".
  const isViewing =
    Boolean(selectedRoom) &&
    (showConversation ||
      (typeof window !== "undefined" && window.innerWidth >= 1024));
  useEffect(() => {
    setActiveRoom(isViewing ? selectedRoom : null);
    if (isViewing && selectedRoom) markRoomRead(selectedRoom);
    return () => setActiveRoom(null);
  }, [isViewing, selectedRoom, setActiveRoom, markRoomRead]);

  // History + room socket for the selected conversation.
  useEffect(() => {
    if (!selectedRoom || !myId) return undefined;
    let closed = false;
    let retryTimer = null;
    let attempt = 0;

    nearBottomRef.current = true;
    authApiClient
      .get(`pickups/${selectedRoom}/messages/`)
      .then((res) => {
        if (closed) return;
        setMsgs(
          asList(res.data).map((m) => ({
            id: m.id,
            sender_id: m.sender,
            text: m.message,
            created_at: m.created_at,
            read_at: m.read_at,
            status: "sent",
          })),
        );
        requestAnimationFrame(() => scrollToBottom("instant"));
      })
      .catch(() => {
        if (!closed) setMsgs([]);
      });

    const connect = () => {
      if (closed) return;
      const access = getStoredTokens()?.access;
      const ws = access
        ? new WebSocket(`${WS_BASE_URL}/ws/chat/${selectedRoom}/`, [
            "ecotrack-jwt",
            access,
          ])
        : new WebSocket(`${WS_BASE_URL}/ws/chat/${selectedRoom}/`);
      wsRef.current = ws;
      ws.onopen = () => {
        attempt = 0;
        setSocketReady(true);
        // Anything that arrived while we were away: reconcile list.
        refreshRooms();
        if (showConversationRef.current) {
          ws.send(JSON.stringify({ type: "read" }));
        }
      };
      ws.onmessage = (e) => {
        let data;
        try {
          data = JSON.parse(e.data);
        } catch {
          return;
        }
        if (data.type === "chat.message" && data.message) {
          appendMessage({
            id: data.message.id,
            client_id: data.message.client_id,
            sender_id: data.message.sender_id,
            text: data.message.text,
            created_at: data.message.created_at,
            read_at: data.message.read_at,
            status: "sent",
          });
          if (
            String(data.message.sender_id) !== String(myId) &&
            showConversationRef.current
          ) {
            ws.send(JSON.stringify({ type: "read" }));
          }
        } else if (
          data.type === "chat.read" &&
          String(data.reader_id) !== String(myId)
        ) {
          setMsgs((prev) =>
            prev.map((m) =>
              String(m.sender_id) === String(myId) && !m.read_at
                ? { ...m, read_at: data.read_at }
                : m,
            ),
          );
        } else if (
          data.type === "chat.typing" &&
          String(data.sender_id) !== String(myId)
        ) {
          setPartnerTyping(Boolean(data.typing));
        }
      };
      ws.onclose = () => {
        setSocketReady(false);
        if (closed) return;
        attempt += 1;
        retryTimer = setTimeout(
          connect,
          Math.min(15000, 1000 * 2 ** Math.min(attempt, 4)),
        );
      };
      ws.onerror = () => ws.close();
    };
    connect();

    return () => {
      closed = true;
      if (retryTimer) clearTimeout(retryTimer);
      wsRef.current?.close();
      setSocketReady(false);
    };
  }, [selectedRoom, myId, appendMessage, refreshRooms, scrollToBottom, setMsgs]);

  const openRoom = (roomId) => {
    setPartnerTyping(false);
    setShowNewPill(false);
    setManualRoom(roomId);
    setShowConversation(true);
    markRoomRead(roomId);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("page", "chat");
        next.set("room", roomId);
        return next;
      },
      { preventScrollReset: true },
    );
  };

  const backToList = () => {
    setShowConversation(false);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete("room");
        return next;
      },
      { preventScrollReset: true },
    );
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    const ws = wsRef.current;
    if (ws?.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ typing: true }));
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ typing: false }));
      }
    }, 2500);
  };

  const deliver = useCallback((msg) => {
    const ws = wsRef.current;
    if (ws?.readyState !== WebSocket.OPEN) {
      setMsgs((prev) =>
        prev.map((m) =>
          m.client_id === msg.client_id ? { ...m, status: "failed" } : m,
        ),
      );
      return;
    }
    ws.send(
      JSON.stringify({ message: msg.text, client_id: msg.client_id }),
    );
  }, [setMsgs]);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ typing: false }));
    }
    const msg = {
      id: `local-${Date.now()}`,
      client_id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      sender_id: myId,
      text,
      created_at: new Date().toISOString(),
      read_at: null,
      status: "sending",
    };
    setInput("");
    nearBottomRef.current = true;
    setMsgs((prev) => [...prev, msg]);
    requestAnimationFrame(() => scrollToBottom());
    deliver(msg);
  };

  const retry = (msg) => {
    setMsgs((prev) =>
      prev.map((m) =>
        m.client_id === msg.client_id ? { ...m, status: "sending" } : m,
      ),
    );
    deliver(msg);
  };

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    nearBottomRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    if (nearBottomRef.current) setShowNewPill(false);
  };

  const partner = currentRoom?.partner;
  // Schedule rides along when the room payload includes its pickup;
  // absent on older payloads, in which case nothing extra is shown.
  const roomPickup = currentRoom?.pickup || currentRoom;
  const roomSchedule =
    roomPickup?.scheduled_date || roomPickup?.scheduled_slot
      ? formatSchedule(roomPickup)
      : null;
  let lastDay = null;

  return (
    <div className="mx-auto grid h-[calc(100dvh-56px-64px-env(safe-area-inset-bottom))] max-w-6xl gap-4 p-4 sm:p-6 lg:h-[calc(100dvh-68px)] lg:grid-cols-[320px_minmax(0,1fr)] lg:p-7">
      {/* Conversation list — live from ChatContext */}
      <section
        className={`card min-h-0 flex-col overflow-hidden ${showConversation ? "hidden lg:flex" : "flex"}`}
        aria-label="Conversations"
      >
        <div className="border-b border-line px-5 py-4">
          <p className="eyebrow-muted">Pickup chat</p>
          <h2 className="mt-1 text-[19px] font-extrabold text-ink">Messages</h2>
        </div>
        <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto">
          {loadingRooms && rooms.length === 0 && (
            <li>
              <SkeletonRegion label="Loading conversations" className="divide-y divide-line">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-3.5">
                    <SkeletonBlock className="h-11 w-11 shrink-0 rounded-full" />
                    <div className="flex-1">
                      <SkeletonBlock className="h-3.5 w-28" />
                      <SkeletonBlock className="mt-1.5 h-3 w-40" />
                    </div>
                    <SkeletonBlock className="h-3 w-8" />
                  </div>
                ))}
              </SkeletonRegion>
            </li>
          )}
          {rooms.map((room) => {
            const unread = room.unread_count || 0;
            const active = String(selectedRoom) === String(room.id);
            const last = room.last_message;
            const typing = Boolean(typingRooms[room.id]);
            const preview = typing
              ? "typing…"
              : last
                ? `${String(last.sender_id) === String(myId) ? "You: " : ""}${last.text}`
                : "Say hello and agree on a pickup time";
            return (
              <li key={room.id}>
                <button
                  type="button"
                  onClick={() => openRoom(room.id)}
                  aria-current={active ? "true" : undefined}
                  aria-label={`${room.partner?.name || "Chat"}${unread ? `, ${unread} unread` : ""}`}
                  className={`relative flex min-h-[72px] w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors ${
                    active ? "bg-accent-soft" : "hover:bg-soft"
                  }`}
                >
                  {room.partner?.avatar ? (
                    <img
                      src={room.partner.avatar}
                      alt=""
                      className="h-11 w-11 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary font-display text-[13px] font-extrabold text-on-primary">
                      {initials(room.partner?.name)}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2">
                      <span
                        className={`min-w-0 flex-1 truncate text-[15px] text-ink ${
                          unread ? "font-extrabold" : "font-semibold"
                        }`}
                      >
                        {room.partner?.name || "EcoTrack user"}
                      </span>
                      {last && (
                        <span
                          className={`num shrink-0 text-[11px] ${
                            unread ? "font-bold text-accent" : "text-muted"
                          }`}
                        >
                          {relativeTime(last.created_at)}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 flex items-center gap-2">
                      <span
                        className={`min-w-0 flex-1 truncate text-[13px] ${
                          typing
                            ? "font-semibold text-primary italic"
                            : unread
                              ? "font-bold text-ink"
                              : "text-muted"
                        }`}
                      >
                        {preview}
                      </span>
                      {unread > 0 && (
                        <span className="num flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">
                          {unread > 99 ? "99+" : unread}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
          {!loadingRooms && rooms.length === 0 && (
            <li className="px-5 py-8 text-sm leading-relaxed text-muted">
              No chats yet. A chat opens here once a recycler accepts a pickup.
            </li>
          )}
        </ul>
      </section>

      {/* Active conversation */}
      <section
        className={`card relative min-h-0 flex-col overflow-hidden ${showConversation ? "flex" : "hidden lg:flex"}`}
        aria-label="Active conversation"
      >
        {selectedRoom && partner ? (
          <>
            <div className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
              <button
                type="button"
                onClick={backToList}
                aria-label="Back to conversations"
                className="icon-btn lg:hidden"
              >
                <Ic n="chevron-left" s={17} />
              </button>
              {partner.avatar ? (
                <img
                  src={partner.avatar}
                  alt=""
                  className="h-10 w-10 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-display text-[13px] font-extrabold text-on-primary">
                  {initials(partner.name)}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">{partner.name}</p>
                <p className="truncate text-xs text-muted">
                  {partnerTyping
                    ? "typing…"
                    : partner.role?.toLowerCase() === "recycler"
                      ? "Recycler"
                      : "Customer"}
                  {!socketReady && " · reconnecting…"}
                  {roomSchedule && ` · Pickup ${roomSchedule}`}
                </p>
              </div>
            </div>

            <div
              ref={scrollRef}
              onScroll={onScroll}
              className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5"
            >
              {loadingMsgs && (
                <SkeletonRegion label="Loading messages" className="space-y-3">
                  <SkeletonBlock className="h-10 w-3/5" />
                  <SkeletonBlock className="ml-auto h-10 w-1/2" />
                  <SkeletonBlock className="h-10 w-2/5" />
                  <SkeletonBlock className="ml-auto h-10 w-3/5" />
                </SkeletonRegion>
              )}
              {!loadingMsgs && msgs.length === 0 && (
                <p className="py-10 text-center text-sm text-muted">
                  No messages yet. Say hello and agree on a pickup time.
                </p>
              )}
              {!loadingMsgs &&
                msgs.map((m) => {
                  const mine = String(m.sender_id) === String(myId);
                  const day = dayLabel(m.created_at);
                  const separator = day !== lastDay ? day : null;
                  lastDay = day;
                  return (
                    <div key={m.client_id || m.id}>
                      {separator && (
                        <p className="py-2 text-center">
                          <span className="num inline-block border border-line bg-soft px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-muted uppercase">
                            {separator}
                          </span>
                        </p>
                      )}
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className={`flex ${mine ? "justify-end" : "justify-start"}`}
                      >
                        <div className="max-w-[80%] sm:max-w-[65%]">
                          <p
                            className={`px-3.5 py-2.5 text-sm break-words ${
                              mine
                                ? "rounded-md rounded-br-[2px] bg-primary text-on-primary"
                                : "rounded-md rounded-bl-[2px] border border-line bg-surface text-ink"
                            } ${m.status === "sending" ? "opacity-70" : ""}`}
                          >
                            {m.text}
                          </p>
                          <p
                            className={`num mt-1 flex items-center gap-1 text-[10px] text-muted ${
                              mine ? "justify-end" : ""
                            }`}
                          >
                            {clockTime(m.created_at)}
                            {mine && m.status === "sending" && <span>· sending</span>}
                            {mine && m.status === "sent" && (
                              <span
                                className={m.read_at ? "font-bold text-primary" : ""}
                                aria-label={m.read_at ? "Read" : "Sent"}
                                title={m.read_at ? "Read" : "Sent"}
                              >
                                {m.read_at ? "✓✓" : "✓"}
                              </span>
                            )}
                            {mine && m.status === "failed" && (
                              <button
                                type="button"
                                onClick={() => retry(m)}
                                className="cursor-pointer font-bold text-danger underline"
                              >
                                Failed — tap to retry
                              </button>
                            )}
                          </p>
                        </div>
                      </motion.div>
                    </div>
                  );
                })}

              <AnimatePresence>
                {partnerTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="flex justify-start"
                    aria-label="Partner is typing"
                  >
                    <span className="flex items-center gap-1 rounded-md rounded-bl-[2px] border border-line bg-surface px-3.5 py-3">
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          className="h-1.5 w-1.5 rounded-full bg-muted"
                          animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                          transition={{
                            duration: 0.9,
                            repeat: Infinity,
                            delay: i * 0.15,
                          }}
                        />
                      ))}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {showNewPill && (
                <motion.button
                  type="button"
                  onClick={() => scrollToBottom()}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute bottom-20 left-1/2 z-10 -translate-x-1/2 cursor-pointer rounded-full bg-ink px-3.5 py-2 text-xs font-bold text-canvas shadow-lg"
                >
                  New message ↓
                </motion.button>
              )}
            </AnimatePresence>

            <div className="flex gap-2 border-t border-line p-3 sm:p-4">
              <label htmlFor="chat-input" className="sr-only">
                Type a message
              </label>
              <input
                id="chat-input"
                value={input}
                onChange={handleInputChange}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Type a message…"
                maxLength={2000}
                className="input min-w-0 flex-1"
              />
              <button
                type="button"
                onClick={send}
                disabled={!input.trim()}
                aria-label="Send message"
                className="btn-primary shrink-0 px-4"
              >
                <Ic n="send" s={16} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-md border border-line bg-soft text-primary">
              <Ic n="chat" s={22} />
            </span>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              {loadingRooms
                ? "Loading your conversations…"
                : "Pick a conversation on the left. Chats are tied to accepted pickups."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
