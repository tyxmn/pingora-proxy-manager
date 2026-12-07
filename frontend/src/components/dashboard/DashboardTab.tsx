import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRealtimeStats, useHistoryStats } from "@/hooks/useStats";
import { Activity, HardDrive, ShieldCheck, AlertTriangle } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useTranslation } from "react-i18next";

const RANGE_OPTIONS = [
  { label: "1H", hours: 1, unit: "req/min" },
  { label: "12H", hours: 12, unit: "req/min" },
  { label: "1D", hours: 24, unit: "req/min" },
  { label: "7D", hours: 168, unit: "req/hour" },
  { label: "1M", hours: 720, unit: "req/4h" },
  { label: "3M", hours: 2160, unit: "req/day" },
] as const;

export function DashboardTab() {
  const { t } = useTranslation();
  const [hours, setHours] = useState<number>(24);
  const { data: realtime } = useRealtimeStats();
  const { data: history } = useHistoryStats(hours);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const selectedRange = RANGE_OPTIONS.find((r) => r.hours === hours) ?? RANGE_OPTIONS[2];

  const periodTotals = useMemo(() => {
    const rows = history ?? [];
    return rows.reduce(
      (acc, r) => ({
        requests: acc.requests + (r.total_requests || 0),
        bytes: acc.bytes + (r.total_bytes || 0),
        s2xx: acc.s2xx + (r.status_2xx || 0),
        errors: acc.errors + (r.status_4xx || 0) + (r.status_5xx || 0),
      }),
      { requests: 0, bytes: 0, s2xx: 0, errors: 0 }
    );
  }, [history]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.totalRequests')}</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{realtime?.requests.toLocaleString() ?? "-"}</div>
            <p className="text-xs text-muted-foreground">
              {t('dashboard.sinceRestart')}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.dataTransfer')}</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatBytes(realtime?.bytes ?? 0)}</div>
            <p className="text-xs text-muted-foreground">
              {t('dashboard.totalBandwidth')}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.successRate')}</CardTitle>
            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{realtime?.status_2xx.toLocaleString() ?? "-"}</div>
            <p className="text-xs text-muted-foreground">
              {t('dashboard.successfulResponses')}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.errors')}</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {((realtime?.status_4xx ?? 0) + (realtime?.status_5xx ?? 0)).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {t('dashboard.clientServerErrors')}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="col-span-4">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>{t('dashboard.trafficOverview')}</CardTitle>
            <CardDescription>
              Last {selectedRange.label} ({selectedRange.unit}) · Total: {periodTotals.requests.toLocaleString()} reqs · {formatBytes(periodTotals.bytes)} · 2xx: {periodTotals.s2xx.toLocaleString()} · Err: {periodTotals.errors.toLocaleString()}
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-1">
            {RANGE_OPTIONS.map((opt) => (
              <Button
                key={opt.label}
                type="button"
                size="sm"
                variant={hours === opt.hours ? "default" : "outline"}
                className="h-7 px-2.5 text-xs"
                onClick={() => setHours(opt.hours)}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="pl-2">
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history ?? []}>
                <defs>
                  <linearGradient id="colorReqs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <Tooltip />
                <Area type="monotone" dataKey="total_requests" stroke="#8884d8" fillOpacity={1} fill="url(#colorReqs)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
