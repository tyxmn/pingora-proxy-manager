import { useMemo, useState } from "react";
import { RefreshCw, Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useHosts, useDeleteHost, type Host } from "@/hooks/useHosts";
import { useCertificates } from "@/hooks/useCertificates";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { HostsTable } from "./HostsTable";
import { AddHostDialog } from "./AddHostDialog";
import { EditHostDialog } from "./EditHostDialog";
import { IssueCertDialog } from "./IssueCertDialog";

export function HostsTab() {
  const { t } = useTranslation();
  const { canManageHosts } = useAuth();
  const { data: hosts, isLoading, refetch } = useHosts();
  const { certs } = useCertificates();
  const deleteHostMutation = useDeleteHost();

  const [searchQuery, setSearchQuery] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCertOpen, setIsCertOpen] = useState(false);
  const [editingHost, setEditingHost] = useState<Host | null>(null);
  const [certDomain, setCertDomain] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const handleIssueCert = (domain: string) => {
    setCertDomain(domain);
    setIsCertOpen(true);
  };

  const openEdit = (host: Host) => {
    setEditingHost(host);
    setIsEditOpen(true);
  };

  const filteredHosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return hosts || [];
    return (hosts || []).filter(
      (h) =>
        h.domain.toLowerCase().includes(q) ||
        h.target.toLowerCase().includes(q) ||
        (h.redirect_to || "").toLowerCase().includes(q)
    );
  }, [hosts, searchQuery]);

  return (
    <Card className="shadow-xs">
      <CardHeader className="pb-4 border-b border-border">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">{t("hosts.title")}</CardTitle>
              <Badge variant="secondary" className="text-xs font-normal tabular-nums">
                {hosts?.length ?? 0}
              </Badge>
            </div>
            <CardDescription className="text-xs mt-1">{t("hosts.description")}</CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                placeholder={t("hosts.searchDomains")}
                className="w-[210px] pl-8 pr-7 h-9 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={() => refetch()}
              disabled={isLoading}
              title={t("common.refresh")}
              aria-label={t("common.refresh")}
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>

            {canManageHosts && <AddHostDialog open={isAddOpen} onOpenChange={setIsAddOpen} />}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <HostsTable
          hosts={filteredHosts}
          certs={certs}
          canManageHosts={canManageHosts}
          onEdit={openEdit}
          onIssueCert={handleIssueCert}
          onDelete={(domain) => setDeleteTarget(domain)}
        />
      </CardContent>

      <EditHostDialog
        key={`${editingHost?.domain ?? "none"}-${isEditOpen ? "open" : "closed"}`}
        host={editingHost}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      />

      <IssueCertDialog domain={certDomain} open={isCertOpen} onOpenChange={setIsCertOpen} />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t("hosts.deleteConfirm", { domain: deleteTarget ?? "" })}
        description={
          deleteTarget ? t("hosts.deleteWarning", { domain: deleteTarget }) : undefined
        }
        confirmLabel={t("hosts.delete")}
        isLoading={deleteHostMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) {
            deleteHostMutation.mutate(deleteTarget);
          }
        }}
      />
    </Card>
  );
}
