import { useContext } from "react";
import ChatContext from "../context/ChatContext";

const EMPTY_CHAT = {
  rooms: [],
  loadingRooms: false,
  totalUnread: 0,
  connected: false,
  typingRooms: {},
  refreshRooms: () => {},
  markRoomRead: () => {},
  setActiveRoom: () => {},
  subscribe: () => () => {},
};

export function useChatContext() {
  return useContext(ChatContext) || EMPTY_CHAT;
}
