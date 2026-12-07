import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRealtimeStats, useHistoryStats } from "@/hooks/useStats";
import { Activity, AlertTriangle, HardDrive, ShieldCheck } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

const RANGE_OPTIONS = [
  { label: "1H", hours: 1, unit: "req/min" },
  { label: "12H", hours: 12, unit: "req/min" },
  { label: "1D", hours: 24, unit: "req/min" },
  { label: "7D", hours: 168, unit: "req/hour" },
  { label: "1M", hours: 720, unit: "req/4h" },
  { label: "3M", hours: 2160, unit: "req/day" },
] as const;

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function DashboardTab() {
  const { t } = useTranslation();
  const [hours, setHours] = useState<number>(24);
  const { data: realtime } = useRealtimeStats();
  const { data: history } = useHistoryStats(hours);

  const selectedRange = RANGE_OPTIONS.find((r) => r.hours === hours) ?? RANGE_OPTIONS[2];

  const totalRequests = realtime?.requests ?? 0;
  const success2xx = realtime?.status_2xx ?? 0;
  const errorsTotal = (realtime?.status_4xx ?? 0) + (realtime?.status_5xx ?? 0);
  const successRatio =
    totalRequests > 0 ? `${((success2xx / totalRequests) * 100).toFixed(1)}%` : null;
  const errorRatio =
    totalRequests > 0 ? `${((errorsTotal / totalRequests) * 100).toFixed(1)}%` : null;

  const chartData = useMemo(
    () =>
      (history ?? []).map((row) => ({
        ...row,
        errors_total: (row.status_4xx || 0) + (row.status_5xx || 0),
      })),
    [history]
  );

  const periodTotals = useMemo(() => {
    return chartData.reduce(
      (acc, r) => ({
        requests: acc.requests + (r.total_requests || 0),
        bytes: acc.bytes + (r.total_bytes || 0),
        s2xx: acc.s2xx + (r.status_2xx || 0),
        errors: acc.errors + r.errors_total,
      }),
      { requests: 0, bytes: 0, s2xx: 0, errors: 0 }
    );
  }, [chartData]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {t("dashboard.totalRequests")}
            </CardTitle>
            <div className="h-7 w-7 rounded-md bg-muted flex items-center justify-center">
              <Activity className="h-3.5 w-3.5 text-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tracking-tight tabular-nums">
              {realtime ? totalRequests.toLocaleString() : "-"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{t("dashboard.sinceRestart")}</p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {t("dashboard.dataTransfer")}
            </CardTitle>
            <div className="h-7 w-7 rounded-md bg-muted flex items-center justify-center">
              <HardDrive className="h-3.5 w-3.5 text-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tracking-tight tabular-nums">
              {formatBytes(realtime?.bytes ?? 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{t("dashboard.totalBandwidth")}</p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {t("dashboard.successRate")}
            </CardTitle>
            <div className="h-7 w-7 rounded-md bg-emerald-500/10 flex items-center justify-center">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold tracking-tight tabular-nums text-emerald-600 dark:text-emerald-400">
                {realtime ? success2xx.toLocaleString() : "-"}
              </span>
              {successRatio && (
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                  ({successRatio})
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("dashboard.successfulResponses")}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {t("dashboard.errors")}
            </CardTitle>
            <div className="h-7 w-7 rounded-md bg-rose-500/10 flex items-center justify-center">
              <AlertTriangle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold tracking-tight tabular-nums text-rose-600 dark:text-rose-400">
                {realtime ? errorsTotal.toLocaleString() : "-"}
              </span>
              {errorRatio && (
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  ({errorRatio})
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("dashboard.clientServerErrors")}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Traffic Overview */}
      <Card className="shadow-xs">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
          <div className="space-y-1">
            <CardTitle className="text-base">{t("dashboard.trafficOverview")}</CardTitle>
            <CardDescription className="text-xs tabular-nums">
              {t("dashboard.periodSummary", {
                range: selectedRange.label,
                unit: selectedRange.unit,
              })}{" "}
              · {periodTotals.requests.toLocaleString()} reqs · {formatBytes(periodTotals.bytes)} ·
              2xx: {periodTotals.s2xx.toLocaleString()} · Err:{" "}
              {periodTotals.errors.toLocaleString()}
            </CardDescription>
          </div>

          <div
            className="inline-flex items-center rounded-md border border-border bg-muted/50 p-0.5 self-start sm:self-auto"
            role="group"
            aria-label="Time range"
          >
            {RANGE_OPTIONS.map((opt) => {
              const active = hours === opt.hours;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setHours(opt.hours)}
                  className={cn(
                    "px-2.5 py-1 rounded text-xs font-medium transition-colors tabular-nums",
                    active
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </CardHeader>

        <CardContent className="pt-5">
          {chartData.length === 0 ? (
            <div className="h-[300px] flex items-center justify-center text-sm text-muted-foreground">
              {t("dashboard.noData")}
            </div>
          ) : (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="ppmReqsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="ppmErrFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-4)" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="var(--chart-4)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis
                    dataKey="time"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    stroke="var(--muted-foreground)"
                    minTickGap={24}
                  />
                  <YAxis
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    stroke="var(--muted-foreground)"
                    width={52}
                    tickFormatter={(v: number) =>
                      v >= 1_000_000
                        ? `${(v / 1_000_000).toFixed(1)}M`
                        : v >= 1_000
                          ? `${(v / 1_000).toFixed(v % 1_000 === 0 ? 0 : 1)}k`
                          : String(v)
                    }
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--popover)",
                      borderColor: "var(--border)",
                      borderRadius: "var(--radius)",
                      color: "var(--popover-foreground)",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    name={t("dashboard.requestsLabel")}
                    dataKey="total_requests"
                    stroke="var(--chart-1)"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#ppmReqsFill)"
                  />
                  <Area
                    type="monotone"
                    name={t("dashboard.errorsLabel")}
                    dataKey="errors_total"
                    stroke="var(--chart-4)"
                    strokeWidth={1.5}
                    fillOpacity={1}
                    fill="url(#ppmErrFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
