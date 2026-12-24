"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type SWRState<T> = {
  data: T | null;
  error: string;
  loading: boolean;
  updatedAt: Date | null;
  reload: () => Promise<void>;
};

/** Lightweight SWR: show last payload, poll every 20s while tab focused, pause when hidden. */
export function useAdminSWR<T>(url: string | null, map?: (json: unknown) => T): SWRState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [settledUrl, setSettledUrl] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const mapRef = useRef(map);
  const latestUrl = useRef(url);

  useEffect(() => {
    mapRef.current = map;
    latestUrl.current = url;
  });

  const reload = useCallback(async () => {
    if (!url) return;
    try {
      const response = await fetch(url);
      if (response.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const json = await response.json();
      // A slower response for an earlier query must not replace the current one.
      if (latestUrl.current !== url) return;
      if (!response.ok) throw new Error(json.error || "โหลดข้อมูลไม่สำเร็จ");
      setData(mapRef.current ? mapRef.current(json) : (json as T));
      setError("");
      setUpdatedAt(new Date());
    } catch (reason) {
      if (latestUrl.current !== url) return;
      setError(reason instanceof Error ? reason.message : "โหลดข้อมูลไม่สำเร็จ");
    } finally {
      if (latestUrl.current === url) setSettledUrl(url);
    }
  }, [url]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    if (!url) return;
    const tick = () => {
      if (document.visibilityState === "hidden") return;
      void reload();
    };
    const id = window.setInterval(tick, 20_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") void reload();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [reload, url]);

  const loading = Boolean(url) && settledUrl !== url;
  return { data, error, loading, updatedAt, reload };
}

export function formatUpdatedAt(date: Date | null) {
  if (!date) return "";
  return `อัปเดตเมื่อ ${date.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}`;
}
