import { useState } from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Plus, Trash2, Edit2, Shield, Eye, Loader2 } from "lucide-react";
import {
  useUsers,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
  type User as UserType,
} from "@/hooks/useUsers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function UsersTab() {
  const { t } = useTranslation();

  const roleConfig = {
    admin: {
      label: t("users.admin"),
      className:
        "bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-300 dark:border-rose-500/30",
      icon: Shield,
    },
    operator: {
      label: t("users.operator"),
      className:
        "bg-blue-500/10 text-blue-700 border-blue-500/20 dark:text-blue-300 dark:border-blue-500/30",
      icon: Edit2,
    },
    viewer: {
      label: t("users.viewer"),
      className: "bg-muted text-muted-foreground border-border",
      icon: Eye,
    },
  };

  const { data: users, isLoading } = useUsers();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserType | null>(null);

  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState("viewer");

  const [editPassword, setEditPassword] = useState("");
  const [editRole, setEditRole] = useState("");

  const handleCreate = async () => {
    if (!newUsername || !newPassword) {
      toast.error(t("users.usernamePasswordRequired"));
      return;
    }

    try {
      await createUser.mutateAsync({
        username: newUsername,
        password: newPassword,
        role: newRole,
      });
      toast.success(t("users.userCreated", { username: newUsername }));
      setCreateOpen(false);
      setNewUsername("");
      setNewPassword("");
      setNewRole("viewer");
    } catch {
      toast.error(t("users.createUserFailed"));
    }
  };

  const handleEdit = async () => {
    if (!editingUser) return;

    const data: { password?: string; role?: string } = {};
    if (editPassword) data.password = editPassword;
    if (editRole && editRole !== editingUser.role) data.role = editRole;

    if (Object.keys(data).length === 0) {
      toast.info(t("users.noChangesToSave"));
      return;
    }

    try {
      await updateUser.mutateAsync({ id: editingUser.id, data });
      toast.success(t("users.userUpdated", { username: editingUser.username }));
      setEditOpen(false);
      setEditingUser(null);
      setEditPassword("");
      setEditRole("");
    } catch {
      toast.error(t("users.updateUserFailed"));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteUser.mutateAsync(deleteTarget.id);
      toast.success(t("users.userDeleted"));
    } catch {
      toast.error(t("users.deleteUserFailed"));
    }
  };

  const openEdit = (user: UserType) => {
    setEditingUser(user);
    setEditRole(user.role);
    setEditPassword("");
    setEditOpen(true);
  };

  const formatDate = (timestamp: number | null): string => {
    if (!timestamp) return t("users.never");
    return new Date(timestamp * 1000).toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <Card className="shadow-xs">
      <CardHeader className="pb-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-base">{t("users.title")}</CardTitle>
            <Badge variant="secondary" className="text-xs font-normal tabular-nums">
              {users?.length ?? 0}
            </Badge>
          </div>
          <CardDescription className="text-xs mt-1">{t("users.description")}</CardDescription>
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              {t("users.addUser")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("users.addUser")}</DialogTitle>
              <DialogDescription>{t("users.addUserDesc")}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="username">{t("users.username")}</Label>
                <Input
                  id="username"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder={t("users.username")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">{t("users.password")}</Label>
                <Input
                  id="password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={t("users.password")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">{t("users.role")}</Label>
                <Select value={newRole} onValueChange={setNewRole}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("users.role")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">
                      {t("users.admin")} - {t("users.roleAdminDesc")}
                    </SelectItem>
                    <SelectItem value="operator">
                      {t("users.operator")} - {t("users.roleOperatorDesc")}
                    </SelectItem>
                    <SelectItem value="viewer">
                      {t("users.viewer")} - {t("users.roleViewerDesc")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)}>
                {t("users.cancel")}
              </Button>
              <Button onClick={handleCreate} disabled={createUser.isPending}>
                {createUser.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t("users.addUser")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-6">{t("users.username")}</TableHead>
              <TableHead>{t("users.role")}</TableHead>
              <TableHead>{t("users.created")}</TableHead>
              <TableHead>{t("users.lastLogin")}</TableHead>
              <TableHead className="text-right pr-6">{t("users.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users?.map((user) => {
              const role = roleConfig[user.role as keyof typeof roleConfig] || roleConfig.viewer;
              const RoleIcon = role.icon;

              return (
                <TableRow key={user.id}>
                  <TableCell className="pl-6 font-medium">{user.username}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`flex items-center gap-1 w-fit text-xs ${role.className}`}
                    >
                      <RoleIcon className="h-3 w-3" />
                      {role.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground tabular-nums">
                    {formatDate(user.created_at)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground tabular-nums">
                    {formatDate(user.last_login)}
                  </TableCell>
                  <TableCell className="text-right pr-6 space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEdit(user)}
                      title={t("users.edit")}
                      aria-label={t("users.edit")}
                    >
                      <Edit2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteTarget(user)}
                      title={t("users.delete")}
                      aria-label={t("users.delete")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
            {(!users || users.length === 0) && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground h-24 text-sm">
                  {t("users.noUsersFound")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("users.editUser")}</DialogTitle>
            <DialogDescription>
              {t("users.editUserDesc", { username: editingUser?.username })}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-role">{t("users.role")}</Label>
              <Select value={editRole} onValueChange={setEditRole}>
                <SelectTrigger>
                  <SelectValue placeholder={t("users.role")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">
                    {t("users.admin")} - {t("users.roleAdminDesc")}
                  </SelectItem>
                  <SelectItem value="operator">
                    {t("users.operator")} - {t("users.roleOperatorDesc")}
                  </SelectItem>
                  <SelectItem value="viewer">
                    {t("users.viewer")} - {t("users.roleViewerDesc")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-password">{t("users.newPassword")}</Label>
              <Input
                id="edit-password"
                type="password"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
                placeholder={t("users.leaveBlank")}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              {t("users.cancel")}
            </Button>
            <Button onClick={handleEdit} disabled={updateUser.isPending}>
              {updateUser.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("users.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t("users.deleteConfirm", { username: deleteTarget?.username ?? "" })}
        confirmLabel={t("users.delete")}
        isLoading={deleteUser.isPending}
        onConfirm={confirmDelete}
      />
    </Card>
  );
}
