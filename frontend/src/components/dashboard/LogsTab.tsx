import { useMemo, useState } from "react";
import { Copy, FileText, Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLogs } from "@/hooks/useLogs";

export function LogsTab() {
  const { t } = useTranslation();
  const { data: logs } = useLogs();
  const [filter, setFilter] = useState("");

  const filteredLogs = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return logs ?? [];
    return (logs ?? []).filter((line) => line.toLowerCase().includes(q));
  }, [logs, filter]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(filteredLogs.join("\n"));
      toast.success(t("logs.copied"));
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <Card className="shadow-xs">
      <CardHeader className="pb-4 border-b border-border">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-base">{t("logs.title")}</CardTitle>
              <Badge variant="secondary" className="text-xs font-normal tabular-nums">
                {t("logs.linesCount", { count: filteredLogs.length })}
              </Badge>
            </div>
            <CardDescription className="text-xs mt-1">{t("logs.description")}</CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder={t("logs.searchPlaceholder")}
                className="w-[210px] pl-8 pr-7 h-9 text-sm"
              />
              {filter && (
                <button
                  type="button"
                  onClick={() => setFilter("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear filter"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              disabled={filteredLogs.length === 0}
            >
              <Copy className="mr-1.5 h-3.5 w-3.5" />
              {t("logs.copyLogs")}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        <div className="h-[520px] overflow-y-auto font-mono text-xs leading-relaxed space-y-1 p-3 bg-zinc-950 text-zinc-200 rounded-md border border-border">
          {filteredLogs.length === 0 ? (
            <div className="text-zinc-500 italic py-4 text-center">{t("logs.noLogs")}</div>
          ) : (
            filteredLogs.map((line, i) => (
              <div key={i} className="break-all border-b border-zinc-900 pb-1">
                <span className="text-zinc-600 select-none mr-2 tabular-nums">
                  {String(i + 1).padStart(3, " ")}
                </span>
                <span>{line}</span>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
