import { useState } from "react";
import { KeyRound, Loader2, LogOut, User as UserIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useChangeOwnPassword, type User } from "@/hooks/useUsers";

interface UserNavProps {
  user: User;
  onLogout: () => void;
}

export function UserNav({ user, onLogout }: UserNavProps) {
  const { t } = useTranslation();
  const changePassword = useChangeOwnPassword();

  const [pwOpen, setPwOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const roleColors: Record<string, string> = {
    admin:
      "bg-rose-500/10 text-rose-700 border-rose-500/20 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
    operator:
      "bg-blue-500/10 text-blue-700 border-blue-500/20 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30",
    viewer: "bg-muted text-muted-foreground border-border",
  };

  const resetForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error(t("users.usernamePasswordRequired"));
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error(t("users.passwordMismatch"));
      return;
    }

    try {
      await changePassword.mutateAsync({
        current_password: currentPassword,
        new_password: newPassword,
      });
      toast.success(t("users.passwordChanged"));
      setPwOpen(false);
      resetForm();
    } catch {
      toast.error(t("users.passwordChangeFailed"));
    }
  };

  return (
    <>
      <div className="flex items-center gap-2 pl-2 border-l border-border">
        <div className="hidden sm:flex items-center gap-2.5 pr-1">
          <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center border border-border">
            <UserIcon className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-xs font-medium text-foreground">{user.username}</span>
            <Badge
              variant="outline"
              className={`mt-0.5 px-1.5 py-0 h-4 w-fit text-[10px] font-medium ${roleColors[user.role] || roleColors.viewer}`}
            >
              {user.role.toUpperCase()}
            </Badge>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setPwOpen(true)}
          title={t("users.changePassword")}
          aria-label={t("users.changePassword")}
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
        >
          <KeyRound className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onLogout}
          title={t("app.logout")}
          aria-label={t("app.logout")}
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>

      <Dialog
        open={pwOpen}
        onOpenChange={(open) => {
          setPwOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>{t("users.changePassword")}</DialogTitle>
            <DialogDescription>{user.username}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleChangePassword} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="current-password">{t("users.currentPassword")}</Label>
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="own-new-password">{t("users.newPassword")}</Label>
              <Input
                id="own-new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm-new-password">{t("users.confirmNewPassword")}</Label>
              <Input
                id="confirm-new-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setPwOpen(false)}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={changePassword.isPending}>
                {changePassword.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t("common.save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
