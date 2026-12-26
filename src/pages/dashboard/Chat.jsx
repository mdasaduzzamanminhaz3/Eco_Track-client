import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ic } from "../../components/ui/Icons";
import authApiClient from "../../services/auth-api-client";
import { asList, getStoredTokens } from "../../services/api-utils";
import { WS_BASE_URL } from "../../services/api-config";
import { SkeletonBlock, SkeletonRegion } from "../../components/ui/Skeleton";

function partnerOf(room, realUserId) {
  const isCustomer = String(room.user?.id || room.user) === String(realUserId);
  const partner = isCustomer ? room.recycler : room.user;
  const fullName = `${partner?.first_name || ""} ${partner?.last_name || ""}`.trim();
  return {
    isCustomer,
    partner,
    name: fullName || partner?.email || (isCustomer ? "Recycler rider" : "Waste customer"),
    email: partner?.email || "Not provided",
  };
}

export function Chat({ activePickupId = null }) {
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(activePickupId || null);
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [isPartnerTyping, setIsPartnerTyping] = useState(false);
  const [realUserId, setRealUserId] = useState(null);
  const [showConversation, setShowConversation] = useState(Boolean(activePickupId));
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const ws = useRef(null);
  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Load current user + active chat rooms once.
  useEffect(() => {
    const initChatData = async () => {
      try {
        const userRes = await authApiClient.get("auth/users/me/");
        if (userRes.data) setRealUserId(userRes.data.id || userRes.data.pk);

        const res = await authApiClient.get("pickups/?chat=true");
        const activeChats = asList(res.data).filter(
          (p) => p.status === "ACCEPTED" || p.status === "COLLECTED",
        );
        setRooms(activeChats);
        setSelectedRoom((current) => current || activePickupId || activeChats[0]?.id || null);
      } catch (err) {
        console.error("Error initializing chat data:", err);
      } finally {
        setLoadingRooms(false);
      }
    };
    initChatData();
  }, [activePickupId]);

  // One conversation per partner.
  const uniqueRooms = (() => {
    const seen = new Set();
    return rooms.filter((room) => {
      const { partner } = partnerOf(room, realUserId);
      const partnerId = partner?.id;
      if (!partnerId || seen.has(partnerId)) return false;
      seen.add(partnerId);
      return true;
    });
  })();

  // Load history + open the live WebSocket for the selected room.
  useEffect(() => {
    if (!selectedRoom || !realUserId) return;

    const fetchMessages = async () => {
      setLoadingMsgs(true);
      try {
        const res = await authApiClient.get(`pickups/${selectedRoom}/messages/`);
        setMsgs(
          asList(res.data).map((m) => {
            const senderId = m.sender?.id || m.sender?.pk || m.sender;
            return {
              id: m.id,
              from: String(senderId) === String(realUserId) ? "me" : "r",
              text: m.message,
              time: new Date(m.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
            };
          }),
        );
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
      } catch (err) {
        console.error("Failed to load history:", err);
        setMsgs([]);
      } finally {
        setLoadingMsgs(false);
      }
    };
    fetchMessages();

    const access = getStoredTokens()?.access;
    const wsUrl = `${WS_BASE_URL}/ws/chat/${selectedRoom}/?user_id=${realUserId}${
      access ? `&token=${encodeURIComponent(access)}` : ""
    }`;
    ws.current = access
      ? new WebSocket(wsUrl, ["ecotrack-jwt", access])
      : new WebSocket(wsUrl);
    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.typing !== undefined) {
        if (String(data.sender_id) !== String(realUserId)) {
          setIsPartnerTyping(data.typing);
        }
        return;
      }
      const liveSenderId = data.sender_id || data.sender?.id;
      const msgId = data.id || `live-${Date.now()}`;
      setMsgs((prev) => {
        if (prev.some((m) => String(m.id) === String(msgId))) return prev;
        return [
          ...prev,
          {
            id: msgId,
            from: String(liveSenderId) === String(realUserId) ? "me" : "r",
            text: data.message,
            time:
              data.time ||
              new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ];
      });
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    };

    return () => {
      ws.current?.close();
    };
  }, [selectedRoom, realUserId]);

  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ typing: true }));
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        if (ws.current?.readyState === WebSocket.OPEN) {
          ws.current.send(JSON.stringify({ typing: false }));
        }
      }, 2500);
    }
  };

  const send = () => {
    if (!input.trim() || ws.current?.readyState !== WebSocket.OPEN) return;
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    ws.current.send(JSON.stringify({ typing: false }));
    ws.current.send(JSON.stringify({ message: input }));
    setInput("");
  };

  const openRoom = (roomId) => {
    setIsPartnerTyping(false);
    setSelectedRoom(roomId);
    setShowConversation(true);
  };

  const currentRoom = rooms.find((r) => String(r.id) === String(selectedRoom));
  const currentPartner = currentRoom ? partnerOf(currentRoom, realUserId) : null;

  return (
    <div className="mx-auto grid h-[calc(100dvh-68px-60px-env(safe-area-inset-bottom))] max-w-6xl gap-4 p-4 sm:p-6 lg:h-[calc(100dvh-68px)] lg:grid-cols-[300px_minmax(0,1fr)] lg:p-7">
      {/* Conversation list */}
      <section
        className={`card min-h-0 flex-col overflow-hidden ${showConversation ? "hidden lg:flex" : "flex"}`}
        aria-label="Conversations"
      >
        <div className="border-b border-line px-5 py-4">
          <p className="eyebrow-muted">Pickup chat</p>
          <h2 className="mt-1 text-[19px] font-extrabold text-ink">Messages</h2>
        </div>
        <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto">
          {loadingRooms && (
            <li>
              <SkeletonRegion label="Loading conversations" className="divide-y divide-line">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-3.5">
                    <SkeletonBlock className="h-10 w-10 shrink-0" />
                    <div className="flex-1">
                      <SkeletonBlock className="h-3.5 w-28" />
                      <SkeletonBlock className="mt-1.5 h-3 w-36" />
                    </div>
                  </div>
                ))}
              </SkeletonRegion>
            </li>
          )}
          {!loadingRooms && uniqueRooms.map((room) => {
            const { isCustomer, name, email } = partnerOf(room, realUserId);
            const active = String(selectedRoom) === String(room.id);
            return (
              <li key={room.id}>
                <button
                  type="button"
                  onClick={() => openRoom(room.id)}
                  aria-current={active ? "true" : undefined}
                  className={`relative flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left transition-colors ${
                    active ? "bg-accent-soft" : "hover:bg-soft"
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary font-display text-sm font-extrabold text-on-primary">
                    {isCustomer ? "R" : "C"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">{name}</span>
                    <span className="block truncate text-xs text-muted">{email}</span>
                  </span>
                </button>
              </li>
            );
          })}
          {!loadingRooms && uniqueRooms.length === 0 && (
            <li className="px-5 py-8 text-sm leading-relaxed text-muted">
              No chats yet. A chat opens here once a recycler accepts a pickup.
            </li>
          )}
        </ul>
      </section>

      {/* Active conversation */}
      <section
        className={`card min-h-0 flex-col overflow-hidden ${showConversation ? "flex" : "hidden lg:flex"}`}
        aria-label="Active conversation"
      >
        {selectedRoom && currentPartner ? (
          <>
            <div className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
              <button
                type="button"
                onClick={() => setShowConversation(false)}
                aria-label="Back to conversations"
                className="icon-btn lg:hidden"
              >
                <Ic n="chevron-left" s={17} />
              </button>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary font-display font-extrabold text-on-primary">
                {currentPartner.name[0]?.toUpperCase() || "P"}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{currentPartner.name}</p>
                <p className="truncate text-xs text-muted">
                  {isPartnerTyping ? "Typing…" : currentPartner.email}
                </p>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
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
              {!loadingMsgs && msgs.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}
                >
                  <div className="max-w-[80%] sm:max-w-[65%]">
                    <p
                      className={`px-3.5 py-2.5 text-sm break-words ${
                        m.from === "me"
                          ? "rounded-md rounded-br-[2px] bg-primary text-on-primary"
                          : "rounded-md rounded-bl-[2px] border border-line bg-surface text-ink"
                      }`}
                    >
                      {m.text}
                    </p>
                    <p
                      className={`num mt-1 text-[10px] text-muted ${m.from === "me" ? "text-right" : ""}`}
                    >
                      {m.time}
                    </p>
                  </div>
                </motion.div>
              ))}

              <AnimatePresence>
                {isPartnerTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="flex justify-start"
                    aria-label="Partner is typing"
                  >
                    <span className="rounded-md rounded-bl-[2px] border border-line bg-surface px-3.5 py-2.5 font-mono text-[11px] tracking-[0.08em] text-muted uppercase">
                      Typing…
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={bottomRef} />
            </div>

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
