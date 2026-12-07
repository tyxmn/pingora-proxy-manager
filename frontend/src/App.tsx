import { lazy, Suspense, useState } from "react";
import { Toaster, toast } from "sonner";
import { useTranslation } from "react-i18next";
import {
  Activity,
  ArrowLeftRight,
  Eye,
  EyeOff,
  FileCode2,
  Globe,
  History,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  Menu,
  ScrollText,
  ShieldCheck,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { AuthContext } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { DashboardTab } from "@/components/dashboard/DashboardTab";
import { HostsTab } from "@/components/hosts/HostsTab";
import { StreamsTab } from "@/components/streams/StreamsTab";
import { LogsTab } from "@/components/dashboard/LogsTab";
import { SettingsTab } from "@/components/dashboard/SettingsTab";
import { AccessListsTab } from "@/components/access/AccessListsTab";
import { UsersTab } from "@/components/users/UsersTab";
import { AuditLogsTab } from "@/components/audit/AuditLogsTab";
import { CertificatesTab } from "@/components/dns/CertificatesTab";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ModeToggle } from "@/components/mode-toggle";
import { UserNav } from "@/components/layout/UserNav";
import { useCurrentUser } from "@/hooks/useUsers";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import ppnIcon from "@/assets/ppnicon.png";

const Devtools = import.meta.env.DEV
  ? lazy(() =>
      import("@tanstack/react-query-devtools").then((m) => ({
        default: m.ReactQueryDevtools,
      }))
    )
  : null;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

type NavSectionId =
  | "dashboard"
  | "hosts"
  | "streams"
  | "access"
  | "certs"
  | "audit"
  | "logs"
  | "users"
  | "settings";

interface NavItem {
  id: NavSectionId;
  labelKey: string;
  icon: LucideIcon;
  visible: boolean;
}

interface NavGroup {
  labelKey: string;
  items: NavItem[];
}

function App() {
  const { t } = useTranslation();
  const [token, setToken] = useState<string | null>(api.getToken());

  const [loginId, setLoginId] = useState("");
  const [loginPw, setLoginPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginId, password: loginPw }),
      });

      if (res.ok) {
        const data = await res.json();
        api.setToken(data.token);
        setToken(data.token);
        setLoginPw("");
        toast.success(t("login.welcomeBack", { username: loginId }));
      } else {
        toast.error(t("login.invalidCredentials"));
      }
    } catch {
      toast.error(t("login.serverError"));
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    api.removeToken();
    setToken(null);
    queryClient.clear();
    toast.info(t("login.loggedOut"));
  };

  if (!token) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-background px-4 py-6">
        <Toaster position="top-center" />
        <div className="flex items-center justify-between max-w-5xl w-full mx-auto">
          <div className="flex items-center gap-2.5">
            <img src={ppnIcon} alt="Pingora" className="h-9 w-9 object-contain shrink-0" />
            <span className="font-semibold text-sm tracking-tight text-foreground">
              {t("app.mainTitle")}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <ModeToggle />
            <LanguageSwitcher />
          </div>
        </div>

        <div className="flex items-center justify-center py-8">
          <Card className="w-full max-w-[380px] shadow-sm border-border">
            <CardHeader className="space-y-1.5 pb-4">
              <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mb-2">
                <Lock className="h-4 w-4 text-primary" />
              </div>
              <CardTitle className="text-lg font-semibold tracking-tight">
                {t("app.title")}
              </CardTitle>
              <CardDescription className="text-xs">{t("app.subtitle")}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="username" className="text-xs font-medium">
                    {t("login.username")}
                  </Label>
                  <Input
                    id="username"
                    autoComplete="username"
                    autoFocus
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    disabled={loginLoading}
                    placeholder="admin"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password" className="text-xs font-medium">
                    {t("login.password")}
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPw ? "text" : "password"}
                      autoComplete="current-password"
                      value={loginPw}
                      onChange={(e) => setLoginPw(e.target.value)}
                      disabled={loginLoading}
                      className="pr-9"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      tabIndex={-1}
                      aria-label={showPw ? "Hide password" : "Show password"}
                    >
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={loginLoading}>
                  {loginLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {t("login.signIn")}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <p className="text-center text-xs text-muted-foreground">{t("app.mainSubtitle")}</p>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <MainLayout onLogout={handleLogout} />
      {Devtools && (
        <Suspense fallback={null}>
          <Devtools initialIsOpen={false} />
        </Suspense>
      )}
    </QueryClientProvider>
  );
}

function MainLayout({ onLogout }: { onLogout: () => void }) {
  const { t } = useTranslation();
  const { data: user, isLoading: userLoading } = useCurrentUser();
  const [activeTab, setActiveTab] = useState<NavSectionId>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isAdmin = user?.role === "admin";
  const canManageHosts = user?.role === "admin" || user?.role === "operator";

  const navGroups: NavGroup[] = [
    {
      labelKey: "nav.overview",
      items: [
        {
          id: "dashboard",
          labelKey: "tabs.dashboard",
          icon: LayoutDashboard,
          visible: true,
        },
      ],
    },
    {
      labelKey: "nav.routing",
      items: [
        { id: "hosts", labelKey: "tabs.hosts", icon: Globe, visible: true },
        { id: "streams", labelKey: "tabs.streams", icon: ArrowLeftRight, visible: true },
        { id: "access", labelKey: "tabs.accessLists", icon: ShieldCheck, visible: true },
        {
          id: "certs",
          labelKey: "tabs.certificates",
          icon: KeyRound,
          visible: canManageHosts,
        },
      ],
    },
    {
      labelKey: "nav.observability",
      items: [
        { id: "logs", labelKey: "tabs.logs", icon: ScrollText, visible: canManageHosts },
        { id: "audit", labelKey: "tabs.auditLogs", icon: History, visible: true },
      ],
    },
    {
      labelKey: "nav.system",
      items: [
        { id: "users", labelKey: "tabs.users", icon: Users, visible: isAdmin },
        { id: "settings", labelKey: "tabs.settings", icon: FileCode2, visible: isAdmin },
      ],
    },
  ];

  const allVisibleItems = navGroups.flatMap((g) => g.items.filter((i) => i.visible));
  const resolvedTab = allVisibleItems.some((i) => i.id === activeTab) ? activeTab : "dashboard";
  const activeItem = allVisibleItems.find((i) => i.id === resolvedTab);

  const selectTab = (id: NavSectionId) => {
    setActiveTab(id);
    setMobileNavOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-14 px-4 flex items-center justify-between border-b border-sidebar-border shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <img src={ppnIcon} alt="Pingora" className="h-9 w-9 object-contain shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-semibold tracking-tight text-sidebar-foreground truncate">
              Pingora
            </div>
            <div className="text-[11px] text-muted-foreground leading-none truncate">
              Proxy Manager
            </div>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden h-8 w-8"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label={t("nav.menu")}>
        {navGroups.map((group) => {
          const visibleItems = group.items.filter((item) => item.visible);
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.labelKey} className="space-y-1">
              <div className="px-2.5 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/80">
                {t(group.labelKey)}
              </div>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive = resolvedTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={cn(
                      "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium transition-colors text-left",
                      isActive
                        ? "bg-primary/10 text-primary dark:bg-primary/15"
                        : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <Icon
                      className={cn("h-4 w-4 shrink-0", isActive ? "text-primary" : "text-muted-foreground")}
                    />
                    <span className="truncate">{t(item.labelKey)}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="px-4 py-3 border-t border-sidebar-border text-[11px] text-muted-foreground flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <Activity className="h-3 w-3 text-emerald-500" />
          Pingora Engine
        </span>
        <span className="font-mono">v1.4.0</span>
      </div>
    </div>
  );

  return (
    <AuthContext.Provider value={{ user, isAdmin, canManageHosts, isLoading: userLoading }}>
      <div className="min-h-screen bg-background text-foreground flex">
        <Toaster position="bottom-right" />

        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0 border-r border-sidebar-border bg-sidebar sticky top-0 h-screen">
          {renderSidebarContent()}
        </aside>

        {/* Mobile Drawer Overlay */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileNavOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 w-64 max-w-[80vw] bg-sidebar border-r border-sidebar-border h-full shadow-lg">
              {renderSidebarContent()}
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header className="sticky top-0 z-30 h-14 border-b border-border bg-card/90 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-8 w-8 shrink-0"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </Button>
              <h1 className="text-base font-semibold tracking-tight truncate">
                {activeItem ? t(activeItem.labelKey) : t("app.mainTitle")}
              </h1>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <ModeToggle />
              <LanguageSwitcher />
              {user && <UserNav user={user} onLogout={onLogout} />}
            </div>
          </header>

          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {resolvedTab === "dashboard" && <DashboardTab />}
            {resolvedTab === "hosts" && <HostsTab />}
            {resolvedTab === "streams" && <StreamsTab />}
            {resolvedTab === "access" && <AccessListsTab />}
            {resolvedTab === "certs" && canManageHosts && <CertificatesTab />}
            {resolvedTab === "users" && isAdmin && <UsersTab />}
            {resolvedTab === "audit" && <AuditLogsTab />}
            {resolvedTab === "logs" && canManageHosts && <LogsTab />}
            {resolvedTab === "settings" && isAdmin && <SettingsTab />}
          </main>
        </div>
      </div>
    </AuthContext.Provider>
  );
}

export default App;
