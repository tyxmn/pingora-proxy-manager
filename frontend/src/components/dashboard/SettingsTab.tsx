import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { RefreshCw, Save } from "lucide-react";
import { api } from "@/lib/api";

export function SettingsTab() {
  const { t } = useTranslation();
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchErrorPage = useCallback(async () => {
    setLoading(true);
    try {
      const content = await api.request("/settings/error-page");
      setHtml(content || "");
    } catch {
      toast.error(t("settings.loadError"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    let active = true;
    const loadInitial = async () => {
      setLoading(true);
      try {
        const content = await api.request("/settings/error-page");
        if (active) setHtml(content || "");
      } catch {
        if (active) toast.error(t("settings.loadError"));
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadInitial();
    return () => {
      active = false;
    };
  }, [t]);

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.request("/settings/error-page", {
        method: "POST",
        body: JSON.stringify({ html }),
      });
      toast.success(t("settings.updateSuccess"));
    } catch {
      toast.error(t("settings.updateError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-xs">
      <CardHeader className="pb-4 border-b border-border">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base">{t("settings.title")}</CardTitle>
            <CardDescription className="text-xs mt-1">{t("settings.description")}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={fetchErrorPage} disabled={loading}>
              <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              {t("settings.reset")}
            </Button>
            <Button size="sm" onClick={handleSave} disabled={loading}>
              <Save className="mr-1.5 h-3.5 w-3.5" />
              {t("settings.save")}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <Textarea
          className="font-mono text-xs leading-relaxed min-h-[440px]"
          value={html}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setHtml(e.target.value)}
          placeholder="<html>...</html>"
        />
      </CardContent>
    </Card>
  );
}
