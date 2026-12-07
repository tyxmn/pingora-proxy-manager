import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface RealtimeStats {
  requests: number;
  bytes: number;
  status_2xx: number;
  status_4xx: number;
  status_5xx: number;
}

export interface HistoryStat {
  timestamp: number;
  total_requests: number;
  total_bytes: number;
  status_2xx: number;
  status_4xx: number;
  status_5xx: number;
  time?: string;
}

export function useRealtimeStats() {
  return useQuery<RealtimeStats>({
    queryKey: ["stats", "realtime"],
    queryFn: () => api.request("/stats/realtime"),
    refetchInterval: 2000,
  });
}

function formatStatTime(ts: number, hours: number): string {
  const d = new Date(ts * 1000);
  if (hours <= 24) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  if (hours <= 720) {
    return d.toLocaleString([], {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function useHistoryStats(hours: number = 24) {
  return useQuery<HistoryStat[]>({
    queryKey: ["stats", "history", hours],
    queryFn: async () => {
      const data: HistoryStat[] = await api.request(`/stats/history?hours=${hours}`);
      return data.map((d) => ({
        ...d,
        time: formatStatTime(d.timestamp, hours),
      }));
    },
    refetchInterval: hours <= 24 ? 60000 : 300000,
  });
}
