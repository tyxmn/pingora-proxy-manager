import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  ArrowRightLeft,
  Copy,
  ExternalLink,
  Link2,
  Lock,
  Settings,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import type { Host } from "@/hooks/useHosts";
import type { Cert } from "@/hooks/useCertificates";

interface HostsTableProps {
  hosts: Host[];
  certs: Cert[];
  canManageHosts: boolean;
  onEdit: (host: Host) => void;
  onIssueCert: (domain: string) => void;
  onDelete: (domain: string) => void;
}

export function HostsTable({
  hosts,
  certs,
  canManageHosts,
  onEdit,
  onIssueCert,
  onDelete,
}: HostsTableProps) {
  const { t } = useTranslation();
  const [now] = useState(() => Math.floor(Date.now() / 1000));

  const handleCopyDomain = async (domain: string) => {
    try {
      await navigator.clipboard.writeText(domain);
      toast.success(t("hosts.copied", { text: domain }));
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="pl-6">{t("hosts.domain")}</TableHead>
          <TableHead>{t("hosts.destination")}</TableHead>
          <TableHead>{t("hosts.status")}</TableHead>
          <TableHead className="text-right pr-6">{t("hosts.actions")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {hosts.length === 0 ? (
          <TableRow>
            <TableCell colSpan={4} className="text-center text-muted-foreground h-28 text-sm">
              {t("hosts.noHostsFound")}
            </TableCell>
          </TableRow>
        ) : (
          hosts.map((host) => {
            const cert = certs.find((c) => c.domain === host.domain);
            let sslColor = "text-muted-foreground/60";
            let sslTitle = "No SSL Certificate";

            if (cert) {
              const daysLeft = Math.floor((cert.expires_at - now) / 86400);
              if (daysLeft < 0) {
                sslColor = "text-rose-600 dark:text-rose-400";
                sslTitle = `Expired (${new Date(cert.expires_at * 1000).toLocaleDateString()})`;
              } else if (daysLeft < 30) {
                sslColor = "text-amber-600 dark:text-amber-400";
                sslTitle = `Expires soon (${daysLeft} days)`;
              } else {
                sslColor = "text-emerald-600 dark:text-emerald-400";
                sslTitle = `Valid until ${new Date(cert.expires_at * 1000).toLocaleDateString()}`;
              }
            }

            const safeHref = `https://${host.domain}`;

            return (
              <TableRow key={host.domain} className="group">
                <TableCell className="pl-6 font-medium">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-sm text-foreground">{host.domain}</span>
                      {cert && (
                        <span title={sslTitle} className="inline-flex items-center">
                          <ShieldCheck className={`h-3.5 w-3.5 ${sslColor}`} />
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopyDomain(host.domain)}
                        title={t("hosts.copyDomain")}
                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                        aria-label={t("hosts.copyDomain")}
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      <a
                        href={safeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={t("hosts.openSite")}
                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                        aria-label={t("hosts.openSite")}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    {(host.ssl_forced || host.access_list_id) && (
                      <div className="flex flex-wrap gap-1">
                        {host.ssl_forced && (
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1.5 py-0 h-4 border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          >
                            <ShieldCheck className="h-2.5 w-2.5 mr-1" />
                            {t("hosts.httpsOnly")}
                          </Badge>
                        )}
                        {host.access_list_id && (
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1.5 py-0 h-4 border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                          >
                            <Lock className="h-2.5 w-2.5 mr-1" />
                            ACL
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </TableCell>

                <TableCell>
                  {host.redirect_to ? (
                    <div className="flex items-center gap-1.5 text-primary">
                      <Link2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="text-xs font-mono truncate max-w-[260px]">
                        {host.redirect_to}
                      </span>
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 tabular-nums">
                        {host.redirect_status}
                      </Badge>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className="text-[10px] uppercase font-mono px-1.5 py-0 h-4 text-muted-foreground"
                      >
                        {host.scheme}
                      </Badge>
                      <span className="text-xs font-mono text-foreground">{host.target}</span>
                    </div>
                  )}
                </TableCell>

                <TableCell>
                  {host.locations && host.locations.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {host.locations.map((l) => (
                        <Badge
                          key={l.path}
                          variant="secondary"
                          className="text-[11px] font-mono font-normal"
                        >
                          {l.path} → {l.target}
                          {l.rewrite && <ArrowRightLeft className="ml-1 h-3 w-3 inline" />}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <span className="text-muted-foreground text-xs">{t("hosts.defaultOnly")}</span>
                  )}
                </TableCell>

                <TableCell className="text-right pr-6">
                  <div className="flex items-center justify-end gap-1">
                    {canManageHosts && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onEdit(host)}
                        title={t("hosts.edit")}
                        aria-label={t("hosts.edit")}
                      >
                        <Settings className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    )}
                    {canManageHosts && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onIssueCert(host.domain)}
                        title={sslTitle}
                        aria-label={t("hosts.issueCert")}
                      >
                        <ShieldCheck className={`h-4 w-4 ${sslColor}`} />
                      </Button>
                    )}
                    {canManageHosts && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => onDelete(host.domain)}
                        title={t("hosts.delete")}
                        aria-label={t("hosts.delete")}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })
        )}
      </TableBody>
    </Table>
  );
}
