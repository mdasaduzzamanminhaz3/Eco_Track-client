import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";
import { Ic } from "../components/ui/Icons";
import authApiClient from "../services/auth-api-client";
import { asList, getStoredTokens } from "../services/api-utils";
import { WS_BASE_URL } from "../services/api-config";

/* Global chat state.
 *
 * One per-user WebSocket (ws/events/) stays connected for the whole
 * signed-in session — not just while a conversation is open — so the
 * chat list, unread badges and toasts update the instant a message
 * arrives, wherever the user currently is. If the socket drops we
 * reconnect with backoff (refreshing the token through the API client
 * first) and fall back to 30s polling while disconnected.
 */

const ChatContext = createContext(null);
export default ChatContext;

function sortRooms(rooms) {
  return [...rooms].sort((a, b) =>
    String(b.updated_at || "").localeCompare(String(a.updated_at || "")),
  );
}

export function ChatProvider({ children }) {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [roomsState, setRoomsState] = useState({ owner: null, list: [] });
  const [connected, setConnected] = useState(false);
  const [typingRooms, setTypingRooms] = useState({});
  const [toast, setToast] = useState(null);

  const userId = user?.id || user?.pk || null;
  const activeRoomRef = useRef(null);
  const listenersRef = useRef(new Set());
  const toastTimerRef = useRef(null);
  const rooms = useMemo(
    () => (roomsState.owner === userId ? roomsState.list : []),
    [roomsState, userId],
  );
  const loadingRooms = Boolean(userId) && roomsState.owner !== userId;
  const roomsRef = useRef([]);
  useEffect(() => {
    roomsRef.current = rooms;
  }, [rooms]);
  const setRooms = useCallback(
    (updater) =>
      setRoomsState((prev) => ({
        owner: userId,
        list:
          typeof updater === "function"
            ? updater(prev.owner === userId ? prev.list : [])
            : updater,
      })),
    [userId],
  );

  const subscribe = useCallback((fn) => {
    listenersRef.current.add(fn);
    return () => listenersRef.current.delete(fn);
  }, []);

  const setActiveRoom = useCallback((roomId) => {
    activeRoomRef.current = roomId ? String(roomId) : null;
  }, []);

  const refreshRooms = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await authApiClient.get("chat/rooms/");
      setRooms(sortRooms(asList(res.data)));
    } catch {
      /* keep whatever we have; socket/polling will retry */
    }
  }, [userId, setRooms]);

  const markRoomRead = useCallback(
    (roomId) => {
      if (!roomId) return;
      setRooms((prev) =>
        prev.map((r) =>
          String(r.id) === String(roomId) ? { ...r, unread_count: 0 } : r,
        ),
      );
      authApiClient.post(`chat/rooms/${roomId}/read/`).catch(() => {});
    },
    [setRooms],
  );

  // Initial load per signed-in user.
  useEffect(() => {
    if (!userId) return undefined;
    let active = true;
    authApiClient
      .get("chat/rooms/")
      .then((res) => {
        if (active) setRooms(sortRooms(asList(res.data)));
      })
      .catch(() => {
        if (active) setRooms([]);
      });
    return () => {
      active = false;
    };
  }, [userId, setRooms]);

  const showToast = useCallback((event) => {
    setToast(event);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 6000);
  }, []);

  const handleEvent = useCallback(
    (event) => {
      listenersRef.current.forEach((fn) => {
        try {
          fn(event);
        } catch {
          /* a listener bug must not kill the stream */
        }
      });

      if (event.type === "chat.typing") {
        if (String(event.sender_id) === String(userId)) return;
        setTypingRooms((prev) => ({
          ...prev,
          [event.room_id]: event.typing ? Date.now() : 0,
        }));
        return;
      }

      if (event.type === "chat.read") {
        // Partner read my messages -> ticks; I read (other device) ->
        // clear this room's unread here too.
        setRooms((prev) =>
          prev.map((r) => {
            if (String(r.id) !== String(event.room_id)) return r;
            const next = { ...r };
            if (String(event.reader_id) === String(userId)) {
              next.unread_count = 0;
            } else if (
              r.last_message &&
              String(r.last_message.sender_id) === String(userId)
            ) {
              next.last_message = { ...r.last_message, read_at: event.read_at };
            }
            return next;
          }),
        );
        return;
      }

      if (event.type !== "chat.message") return;
      const msg = event.message || {};
      const mine = String(msg.sender_id) === String(userId);
      const viewing = activeRoomRef.current === String(event.room_id);
      const known = roomsRef.current.some(
        (r) => String(r.id) === String(event.room_id),
      );
      if (!known) {
        // First message in a room we have not loaded (e.g. pickup just
        // accepted) — pull the authoritative list.
        refreshRooms();
      } else {
        setRooms((prev) =>
          sortRooms(
            prev.map((r) => {
              if (String(r.id) !== String(event.room_id)) return r;
              return {
                ...r,
                updated_at: msg.created_at,
                last_message: {
                  id: msg.id,
                  text: msg.text,
                  sender_id: msg.sender_id,
                  created_at: msg.created_at,
                  read_at: msg.read_at || null,
                },
                unread_count: mine
                  ? r.unread_count
                  : viewing
                    ? 0
                    : (event.unread_count ?? (r.unread_count || 0) + 1),
              };
            }),
          ),
        );
      }
      if (!mine && viewing) {
        // Conversation is open: keep the server-side unread at zero.
        markRoomRead(event.room_id);
      }
      if (!mine && !viewing) {
        showToast(event);
      }
    },
    [userId, refreshRooms, markRoomRead, showToast, setRooms],
  );

  const handleEventRef = useRef(handleEvent);
  useEffect(() => {
    handleEventRef.current = handleEvent;
  }, [handleEvent]);

  // Per-user event socket with reconnect + polling fallback.
  useEffect(() => {
    if (!userId) return undefined;
    let closed = false;
    let ws = null;
    let retryTimer = null;
    let pollTimer = null;
    let attempt = 0;

    const startPolling = () => {
      if (pollTimer) return;
      pollTimer = setInterval(refreshRooms, 30000);
    };
    const stopPolling = () => {
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = null;
    };

    const connect = async () => {
      if (closed) return;
      // A rooms fetch first: it transparently refreshes an expired
      // access token, so the socket never connects with a stale one.
      if (attempt > 0) await refreshRooms();
      if (closed) return;
      const access = getStoredTokens()?.access;
      if (!access) {
        startPolling();
        retryTimer = setTimeout(connect, 15000);
        return;
      }
      ws = new WebSocket(`${WS_BASE_URL}/ws/events/`, ["ecotrack-jwt", access]);
      ws.onopen = () => {
        attempt = 0;
        setConnected(true);
        stopPolling();
        refreshRooms();
      };
      ws.onmessage = (e) => {
        try {
          handleEventRef.current(JSON.parse(e.data));
        } catch {
          /* ignore malformed frames */
        }
      };
      ws.onclose = () => {
        setConnected(false);
        if (closed) return;
        startPolling();
        attempt += 1;
        const delay = Math.min(30000, 1000 * 2 ** Math.min(attempt, 5));
        retryTimer = setTimeout(connect, delay);
      };
      ws.onerror = () => ws?.close();
    };

    connect();
    return () => {
      closed = true;
      if (retryTimer) clearTimeout(retryTimer);
      stopPolling();
      ws?.close();
      setConnected(false);
    };
  }, [userId, refreshRooms]);

  // Expire stale typing flags.
  useEffect(() => {
    const timer = setInterval(() => {
      setTypingRooms((prev) => {
        const now = Date.now();
        let changed = false;
        const next = { ...prev };
        Object.entries(next).forEach(([roomId, at]) => {
          if (at && now - at > 4000) {
            next[roomId] = 0;
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const totalUnread = useMemo(
    () => rooms.reduce((sum, r) => sum + (r.unread_count || 0), 0),
    [rooms],
  );

  const value = useMemo(
    () => ({
      rooms,
      loadingRooms,
      totalUnread,
      connected,
      typingRooms,
      refreshRooms,
      markRoomRead,
      setActiveRoom,
      subscribe,
    }),
    [
      rooms,
      loadingRooms,
      totalUnread,
      connected,
      typingRooms,
      refreshRooms,
      markRoomRead,
      setActiveRoom,
      subscribe,
    ],
  );

  const openToastRoom = () => {
    if (!toast) return;
    const roomId = toast.room_id;
    setToast(null);
    navigate(`/dashboard?page=chat&room=${roomId}`);
  };

  // Never toast over the chat page itself when the list is visible —
  // the row already updates live in front of the user.
  const onChatPage =
    location.pathname.startsWith("/dashboard") &&
    new URLSearchParams(location.search).get("page") === "chat";

  return (
    <ChatContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {toast && !onChatPage && (
          <motion.button
            type="button"
            onClick={openToastRoom}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed right-4 bottom-[calc(84px+env(safe-area-inset-bottom))] left-4 z-[70] flex cursor-pointer items-center gap-3 border border-line bg-surface p-3.5 text-left shadow-[0_18px_40px_-16px_rgba(28,36,32,0.4)] sm:right-6 sm:left-auto sm:w-80 lg:bottom-6"
            aria-label={`New message from ${toast.message?.sender_name || "chat"}. Open conversation.`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary">
              <Ic n="chat" s={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold text-ink">
                {toast.message?.sender_name || "New message"}
              </span>
              <span className="block truncate text-[13px] text-muted">
                {toast.message?.text}
              </span>
            </span>
            <span className="num shrink-0 rounded-[4px] bg-accent px-1.5 py-0.5 text-[11px] font-semibold text-white">
              New
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </ChatContext.Provider>
  );
}
