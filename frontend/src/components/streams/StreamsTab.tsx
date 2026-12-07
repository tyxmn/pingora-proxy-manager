import { useState } from "react";
import { RefreshCw, Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useStreams, useAddStream, useDeleteStream, type Stream } from "@/hooks/useHosts";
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

export function StreamsTab() {
  const { t } = useTranslation();
  const { canManageHosts } = useAuth();
  const { data: streams, isLoading, refetch } = useStreams();
  const addStreamMutation = useAddStream();
  const deleteStreamMutation = useDeleteStream();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [deletePort, setDeletePort] = useState<number | null>(null);
  const [newStream, setNewStream] = useState<Partial<Stream>>({
    listen_port: 8000,
    forward_host: "",
    forward_port: 3306,
    protocol: "tcp",
  });

  const handleAddStream = () => {
    if (!newStream.forward_host) return toast.warning(t("streams.forwardHostRequired"));
    addStreamMutation.mutate(newStream, {
      onSuccess: () => {
        setIsAddOpen(false);
        setNewStream({
          listen_port: 8000,
          forward_host: "",
          forward_port: 3306,
          protocol: "tcp",
        });
      },
    });
  };

  return (
    <Card className="shadow-xs">
      <CardHeader className="pb-4 border-b border-border">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">{t("streams.title")}</CardTitle>
              <Badge variant="secondary" className="text-xs font-normal tabular-nums">
                {streams?.length ?? 0}
              </Badge>
            </div>
            <CardDescription className="text-xs mt-1">{t("streams.description")}</CardDescription>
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
                    {t("streams.addStream")}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t("streams.addStream")}</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label>{t("streams.listenPort")}</Label>
                      <Input
                        type="number"
                        value={newStream.listen_port ?? ""}
                        onChange={(e) =>
                          setNewStream({
                            ...newStream,
                            listen_port: Number.parseInt(e.target.value, 10) || 0,
                          })
                        }
                        placeholder="8000"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>{t("streams.protocol")}</Label>
                      <Select
                        value={newStream.protocol}
                        onValueChange={(v) =>
                          setNewStream({ ...newStream, protocol: v as Stream["protocol"] })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tcp">TCP</SelectItem>
                          <SelectItem value="udp">UDP</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label>{t("streams.forwardHost")}</Label>
                      <Input
                        value={newStream.forward_host}
                        onChange={(e) =>
                          setNewStream({ ...newStream, forward_host: e.target.value })
                        }
                        placeholder="127.0.0.1"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>{t("streams.forwardPort")}</Label>
                      <Input
                        type="number"
                        value={newStream.forward_port ?? ""}
                        onChange={(e) =>
                          setNewStream({
                            ...newStream,
                            forward_port: Number.parseInt(e.target.value, 10) || 0,
                          })
                        }
                        placeholder="3306"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddOpen(false)}>
                      {t("common.cancel")}
                    </Button>
                    <Button onClick={handleAddStream} disabled={addStreamMutation.isPending}>
                      {addStreamMutation.isPending && (
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      {t("streams.save")}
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
              <TableHead className="pl-6">{t("streams.listenPort")}</TableHead>
              <TableHead>{t("streams.protocol")}</TableHead>
              <TableHead>{t("streams.destination")}</TableHead>
              <TableHead className="text-right pr-6">{t("streams.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {streams?.map((stream) => (
              <TableRow key={stream.id}>
                <TableCell className="pl-6 font-mono tabular-nums">:{stream.listen_port}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs font-mono">
                    {stream.protocol.toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {stream.forward_host}:{stream.forward_port}
                </TableCell>
                <TableCell className="text-right pr-6">
                  {canManageHosts && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => setDeletePort(stream.listen_port)}
                      title={t("streams.delete")}
                      aria-label={t("streams.delete")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {(!streams || streams.length === 0) && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground h-24 text-sm">
                  {t("streams.noStreams")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>

      <ConfirmDialog
        open={deletePort !== null}
        onOpenChange={(open) => {
          if (!open) setDeletePort(null);
        }}
        title={t("streams.deleteConfirm", { port: deletePort ?? 0 })}
        confirmLabel={t("streams.delete")}
        isLoading={deleteStreamMutation.isPending}
        onConfirm={() => {
          if (deletePort !== null) {
            deleteStreamMutation.mutate(deletePort);
          }
        }}
      />
    </Card>
  );
}
