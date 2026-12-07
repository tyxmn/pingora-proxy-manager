import { useState } from "react";
import { RefreshCw, Plus, Trash2, User, Globe, Shield, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  useAccessLists,
  useAddAccessList,
  useDeleteAccessList,
  useAddClient,
  useRemoveClient,
  useAddIp,
  useRemoveIp,
  type AccessList,
} from "@/hooks/useAccessLists";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "sonner";

export function AccessListsTab() {
  const { t } = useTranslation();
  const { canManageHosts } = useAuth();
  const { data: accessLists, isLoading, refetch } = useAccessLists();
  const addListMutation = useAddAccessList();
  const deleteListMutation = useDeleteAccessList();
  const addClientMutation = useAddClient();
  const removeClientMutation = useRemoveClient();
  const addIpMutation = useAddIp();
  const removeIpMutation = useRemoveIp();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [deleteListId, setDeleteListId] = useState<number | null>(null);

  const [editingList, setEditingList] = useState<AccessList | null>(null);
  const [isManageOpen, setIsManageOpen] = useState(false);

  const [newClientUser, setNewClientUser] = useState("");
  const [newClientPass, setNewClientPass] = useState("");
  const [newIp, setNewIp] = useState("");
  const [newIpAction, setNewIpAction] = useState<"allow" | "deny">("allow");

  const handleAddList = () => {
    if (!newListName) return toast.warning(t("access.nameRequired"));
    addListMutation.mutate(newListName, {
      onSuccess: () => {
        setIsAddOpen(false);
        setNewListName("");
      },
    });
  };

  const openManage = (list: AccessList) => {
    setEditingList(list);
    setIsManageOpen(true);
  };

  const handleAddClient = () => {
    if (!editingList || !newClientUser || !newClientPass) {
      return toast.warning(t("access.usernamePasswordRequired"));
    }
    addClientMutation.mutate(
      { id: editingList.id, client: { username: newClientUser, password: newClientPass } },
      {
        onSuccess: () => {
          setNewClientUser("");
          setNewClientPass("");
        },
      }
    );
  };

  const handleRemoveClient = (username: string) => {
    if (!editingList) return;
    removeClientMutation.mutate({ id: editingList.id, username });
  };

  const handleAddIp = () => {
    if (!editingList || !newIp) return toast.warning(t("access.ipAddressRequired"));
    addIpMutation.mutate(
      { id: editingList.id, ipRule: { ip: newIp, action: newIpAction } },
      {
        onSuccess: () => {
          setNewIp("");
        },
      }
    );
  };

  const handleRemoveIp = (ip: string) => {
    if (!editingList) return;
    removeIpMutation.mutate({ id: editingList.id, ip });
  };

  const currentEditingList = accessLists?.find((l) => l.id === editingList?.id);

  return (
    <Card className="shadow-xs">
      <CardHeader className="pb-4 border-b border-border">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">{t("access.title")}</CardTitle>
              <Badge variant="secondary" className="text-xs font-normal tabular-nums">
                {accessLists?.length ?? 0}
              </Badge>
            </div>
            <CardDescription className="text-xs mt-1">{t("access.description")}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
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
            {canManageHosts && (
              <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    {t("access.addList")}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t("access.addList")}</DialogTitle>
                    <DialogDescription>
                      Create a new access list to restrict access to your hosts.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label>{t("access.name")}</Label>
                      <Input
                        value={newListName}
                        onChange={(e) => setNewListName(e.target.value)}
                        placeholder={t("access.listPlaceholder")}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddOpen(false)}>
                      {t("common.cancel")}
                    </Button>
                    <Button onClick={handleAddList} disabled={addListMutation.isPending}>
                      {t("common.save")}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-6">{t("access.name")}</TableHead>
              <TableHead>{t("access.clients")}</TableHead>
              <TableHead>{t("access.ipRules")}</TableHead>
              <TableHead className="text-right pr-6">{t("access.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {accessLists?.map((list) => (
              <TableRow key={list.id}>
                <TableCell className="pl-6 font-medium">{list.name}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {list.clients.map((c) => (
                      <Badge key={c.username} variant="outline" className="text-xs font-normal">
                        <User className="h-3 w-3 mr-1 text-muted-foreground" />
                        {c.username}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {list.ips.map((ip) => (
                      <Badge
                        key={ip.ip}
                        variant="outline"
                        className={
                          ip.action === "allow"
                            ? "text-xs font-mono border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : "text-xs font-mono border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                        }
                      >
                        {ip.action === "allow" ? (
                          <Shield className="h-3 w-3 mr-1" />
                        ) : (
                          <Globe className="h-3 w-3 mr-1" />
                        )}
                        {ip.ip}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="text-right pr-6">
                  {canManageHosts && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mr-1.5"
                      onClick={() => openManage(list)}
                    >
                      {t("access.manage")}
                    </Button>
                  )}
                  {canManageHosts && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteListId(list.id)}
                      title={t("access.delete")}
                      aria-label={t("access.delete")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {(!accessLists || accessLists.length === 0) && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground h-24 text-sm">
                  {t("access.noListsFound")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>

      {/* Manage Items Dialog */}
      <Dialog open={isManageOpen} onOpenChange={setIsManageOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              {t("access.manageItems")} - {editingList?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-2">
            {/* Clients Column */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <h3 className="text-sm font-semibold">{t("access.basicAuth")}</h3>
              </div>
              <div className="flex gap-2 items-end">
                <div className="grid gap-1 flex-1">
                  <Label className="text-xs">{t("access.username")}</Label>
                  <Input
                    value={newClientUser}
                    onChange={(e) => setNewClientUser(e.target.value)}
                  />
                </div>
                <div className="grid gap-1 flex-1">
                  <Label className="text-xs">{t("access.password")}</Label>
                  <Input
                    type="password"
                    value={newClientPass}
                    onChange={(e) => setNewClientPass(e.target.value)}
                  />
                </div>
                <Button size="sm" onClick={handleAddClient} disabled={addClientMutation.isPending}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {currentEditingList?.clients.map((client) => (
                  <div
                    key={client.username}
                    className="flex items-center justify-between p-2 bg-muted/60 border border-border rounded text-sm"
                  >
                    <span className="flex items-center">
                      <User className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                      {client.username}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground hover:text-destructive"
                      onClick={() => handleRemoveClient(client.username)}
                      disabled={removeClientMutation.isPending}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
                {currentEditingList?.clients.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    {t("access.noUsers")}
                  </p>
                )}
              </div>
            </div>

            {/* IPs Column */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <h3 className="text-sm font-semibold">{t("access.ipAddressRules")}</h3>
              </div>
              <div className="flex gap-2 items-end">
                <div className="grid gap-1 flex-1">
                  <Label className="text-xs">{t("access.ipAddress")}</Label>
                  <Input
                    value={newIp}
                    onChange={(e) => setNewIp(e.target.value)}
                    placeholder="1.2.3.4"
                  />
                </div>
                <div className="grid gap-1 w-[92px]">
                  <Label className="text-xs">{t("access.action")}</Label>
                  <Select
                    value={newIpAction}
                    onValueChange={(v) => setNewIpAction(v as "allow" | "deny")}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="allow">{t("access.allow")}</SelectItem>
                      <SelectItem value="deny">{t("access.deny")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button size="sm" onClick={handleAddIp} disabled={addIpMutation.isPending}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {currentEditingList?.ips.map((ip) => (
                  <div
                    key={ip.ip}
                    className="flex items-center justify-between p-2 bg-muted/60 border border-border rounded text-sm"
                  >
                    <span className="flex items-center font-mono text-xs">
                      {ip.action === "allow" ? (
                        <Shield className="h-3.5 w-3.5 mr-2 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Globe className="h-3.5 w-3.5 mr-2 text-rose-600 dark:text-rose-400" />
                      )}
                      <span
                        className={
                          ip.action === "deny"
                            ? "text-rose-700 dark:text-rose-300"
                            : "text-emerald-700 dark:text-emerald-300"
                        }
                      >
                        {ip.ip}
                      </span>
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground hover:text-destructive"
                      onClick={() => handleRemoveIp(ip.ip)}
                      disabled={removeIpMutation.isPending}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
                {currentEditingList?.ips.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    {t("access.noIpRules")}
                  </p>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteListId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteListId(null);
        }}
        title={t("access.deleteConfirm")}
        confirmLabel={t("access.delete")}
        isLoading={deleteListMutation.isPending}
        onConfirm={() => {
          if (deleteListId !== null) {
            deleteListMutation.mutate(deleteListId);
          }
        }}
      />
    </Card>
  );
}
