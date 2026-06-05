"use client";

import { createContext, useContext, useEffect, useState } from "react";

const SessionContext = createContext<string | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    let id = localStorage.getItem("braglog-session-id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("braglog-session-id", id);
    }
    setSessionId(id);
  }, []);

  if (!sessionId) return null;

  return (
    <SessionContext.Provider value={sessionId}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
}
