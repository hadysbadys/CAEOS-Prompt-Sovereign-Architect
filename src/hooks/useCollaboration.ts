import { useEffect, useRef, useCallback, useState } from "react";

export interface CollabUser {
  userId: string;
  userName: string;
  color: string;
  joinedAt: number;
  currentStage?: number;
  currentTab?: string;
  isTyping?: boolean;
}

export interface CollabMessage {
  type: "joined" | "presence" | "pipeline_update" | "cursor" | "chat" | "left";
  users?: CollabUser[];
  senderId?: string;
  senderName?: string;
  senderColor?: string;
  event?: "joined" | "left";
  userName?: string;
  stage?: number;
  tab?: string;
  action?: string;
  x?: number;
  y?: number;
  message?: string;
}

interface UseCollaborationOptions {
  room: string;
  userName: string;
  enabled?: boolean;
  onPipelineUpdate?: (msg: CollabMessage) => void;
  onPresenceChange?: (users: CollabUser[]) => void;
  onChatMessage?: (msg: CollabMessage) => void;
}

export function useCollaboration({
  room,
  userName,
  enabled = true,
  onPipelineUpdate,
  onPresenceChange,
  onChatMessage,
}: UseCollaborationOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [clientId, setClientId] = useState<string | null>(null);
  const [myColor, setMyColor] = useState<string>("#10b981");
  const [users, setUsers] = useState<CollabUser[]>([]);
  const [chatLog, setChatLog] = useState<CollabMessage[]>([]);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shouldReconnect = useRef(true);

  // Store callbacks in refs so they never cause the connect() to be re-created
  const onPipelineUpdateRef = useRef(onPipelineUpdate);
  const onPresenceChangeRef = useRef(onPresenceChange);
  const onChatMessageRef = useRef(onChatMessage);
  onPipelineUpdateRef.current = onPipelineUpdate;
  onPresenceChangeRef.current = onPresenceChange;
  onChatMessageRef.current = onChatMessage;

  // Stable room/userName refs to avoid re-creating connect()
  const roomRef = useRef(room);
  const userNameRef = useRef(userName);
  roomRef.current = room;
  userNameRef.current = userName;

  // connect has NO deps from parent — it reads everything from refs
  const connect = useCallback(() => {
    if (!enabled) return;
    const currentRoom = roomRef.current;
    const currentUserName = userNameRef.current;
    if (!currentRoom) return;

    try {
      const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${proto}//${window.location.host}/ws`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        ws.send(JSON.stringify({ type: "join", room: currentRoom, userName: currentUserName }));
      };

      ws.onmessage = (event) => {
        try {
          const msg: CollabMessage = JSON.parse(event.data);
          if (msg.type === "joined") {
            setClientId((msg as any).clientId);
            setMyColor((msg as any).color || "#10b981");
          } else if (msg.type === "presence") {
            const newUsers = msg.users || [];
            setUsers(newUsers);
            onPresenceChangeRef.current?.(newUsers);
          } else if (msg.type === "pipeline_update") {
            onPipelineUpdateRef.current?.(msg);
          } else if (msg.type === "chat") {
            setChatLog(prev => [...prev.slice(-49), msg]);
            onChatMessageRef.current?.(msg);
          }
        } catch (_) {}
      };

      ws.onclose = () => {
        setConnected(false);
        setUsers([]);
        if (shouldReconnect.current) {
          reconnectTimer.current = setTimeout(connect, 4000);
        }
      };

      ws.onerror = () => { ws.close(); };
    } catch (_) {}
  }, [enabled]); // only `enabled` — everything else is read from refs

  useEffect(() => {
    shouldReconnect.current = true;
    connect();
    return () => {
      shouldReconnect.current = false;
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [connect]);

  const sendPipelineUpdate = useCallback((payload: Partial<CollabMessage>) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "pipeline_update", ...payload }));
    }
  }, []);

  const sendChat = useCallback((message: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "chat", message }));
    }
  }, []);

  const sendCursor = useCallback((x: number, y: number) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "cursor", x, y }));
    }
  }, []);

  return { connected, clientId, myColor, users, chatLog, sendPipelineUpdate, sendChat, sendCursor };
}
