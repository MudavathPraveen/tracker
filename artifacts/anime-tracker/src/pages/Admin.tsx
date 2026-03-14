import { useState, useEffect } from "react";
import { useAdminLogin, useAdminGetUsers, useAdminGetDonations, useGetMaintenanceMode, useSetMaintenanceMode } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldAlert, Users, Database, Power, AlertTriangle, CheckCircle2, Smartphone, MessageSquare, Star, LayoutDashboard } from "lucide-react";
import { format } from "date-fns";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useToast } from "@/hooks/use-toast";

type AdminTab = "dashboard" | "users" | "donations" | "feedback" | "settings";

export default function Admin() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [maintenanceMsg, setMaintenanceMsg] = useState("");
  const [upiId, setUpiId] = useState("");
  const [upiSaving, setUpiSaving] = useState(false);
  const [feedback, setFeedback] = useState<any[]>([]);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { mutate: login, isPending: loginPending } = useAdminLogin();
  const { data: users, isLoading: usersLoading } = useAdminGetUsers({ query: { enabled: isAdmin } });
  const { data: donations, isLoading: donationsLoading } = useAdminGetDonations({ query: { enabled: isAdmin } });
  const { data: maintenance } = useGetMaintenanceMode();
  const { mutate: setMaintenance, isPending: maintenancePending } = useSetMaintenanceMode();

  useEffect(() => {
    if (localStorage.getItem("adminAuth") === "true") setIsAdmin(true);
  }, []);

  useEffect(() => {
    if (maintenance) setMaintenanceMsg(maintenance.message || "");
  }, [maintenance]);

  useEffect(() => {
    if (!isAdmin) return;
    fetch("/api/admin/upi", { credentials: "include" })
      .then(r => r.json()).then(d => setUpiId(d.upiId || "")).catch(() => {});
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin || activeTab !== "feedback") return;
    setFeedbackLoading(true);
    fetch("/api/admin/feedback", { credentials: "include" })
      .then(r => r.json()).then(d => setFeedback(d || [])).catch(() => setFeedback([]))
      .finally(() => setFeedbackLoading(false));
  }, [isAdmin, activeTab]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login({ data: { username, password } }, {
      onSuccess: (res) => {
        if (res.admin) {
          setIsAdmin(true);
          localStorage.setItem("adminAuth", "true");
          toast({ title: "Admin Access Granted" });
        }
      },
      onError: () => toast({ title: "Invalid Admin Credentials", variant: "destructive" })
    });
  };

  const handleMaintenanceToggle = (enabled: boolean) => {
    setMaintenance({ data: { enabled, message: maintenanceMsg } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/admin/maintenance"] });
        toast({ title: `Maintenance mode ${enabled ? "enabled" : "disabled"}` });
      }
    });
  };

  const handleSaveUpi = async () => {
    if (!upiId.trim()) return;
    setUpiSaving(true);
    try {
      const r = await fetch("/api/admin/upi", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ upiId }),
      });
      if (!r.ok) throw new Error();
      toast({ title: "UPI ID saved!" });
    } catch {
      toast({ title: "Failed to save UPI ID", variant: "destructive" });
    } finally {
      setUpiSaving(false);
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    localStorage.removeItem("adminAuth");
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-card border border-border p-8 rounded-2xl shadow-2xl">
          <div className="flex justify-center mb-6">
            <ShieldAlert className="w-12 h-12 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold text-white text-center mb-2 uppercase tracking-widest">Restricted Area</h1>
          <p className="text-muted-foreground text-center text-sm mb-8">Admin access only</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="text" placeholder="Username" required
              value={username} onChange={e => setUsername(e.target.value)}
              className="w-full bg-background border border-border rounded-lg px-4 py-3 text-white outline-none focus:border-destructive"
            />
            <input
              type="password" placeholder="Password" required
              value={password} onChange={e => setPassword(e.target.value)}
              className="w-full bg-background border border-border rounded-lg px-4 py-3 text-white outline-none focus:border-destructive"
            />
            <button
              type="submit" disabled={loginPending}
              className="w-full bg-destructive text-white font-bold rounded-lg py-3 hover:bg-destructive/90 transition-colors"
            >
              Authorize
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "users", label: "Users", icon: <Users className="w-4 h-4" /> },
    { id: "donations", label: "Donations", icon: <Database className="w-4 h-4" /> },
    { id: "feedback", label: "Feedback", icon: <MessageSquare className="w-4 h-4" /> },
    { id: "settings", label: "Settings", icon: <Smartphone className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#05050A] text-white">
      {/* Top bar */}
      <div className="border-b border-border bg-card/30 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShieldAlert className="text-destructive w-6 h-6" />
          <span className="font-bold text-lg tracking-widest uppercase">Admin Panel</span>
        </div>
        <button onClick={handleLogout} className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-bold transition-colors">
          Terminate Session
        </button>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-56 min-h-screen border-r border-border bg-card/10 p-4">
          <nav className="space-y-1">
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${
                  activeTab === t.id ? "bg-primary/20 text-primary border border-primary/30" : "text-muted-foreground hover:text-white hover:bg-white/5"
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-6">
          {/* Dashboard */}
          {activeTab === "dashboard" && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Overview</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard label="Total Users" value={users?.length ?? "—"} color="text-blue-400" />
                <StatCard label="Total Donations" value={`₹${donations?.reduce((a, d) => a + d.amount, 0) || 0}`} color="text-green-400" />
                <StatCard label="Feedback" value={feedback?.length ?? "—"} color="text-purple-400" />
                <StatCard label="Maintenance" value={maintenance?.enabled ? "ON" : "OFF"} color={maintenance?.enabled ? "text-destructive" : "text-green-400"} />
              </div>

              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-card border border-border rounded-2xl p-6">
                  <h3 className="font-bold mb-4 flex items-center gap-2"><Power className="w-4 h-4" /> Maintenance Control</h3>
                  <div className="flex gap-2 mb-3">
                    <span className="text-sm text-muted-foreground">Status:</span>
                    {maintenance?.enabled
                      ? <span className="text-destructive font-bold flex items-center gap-1 text-sm"><AlertTriangle className="w-3 h-3" /> ENABLED</span>
                      : <span className="text-green-500 font-bold flex items-center gap-1 text-sm"><CheckCircle2 className="w-3 h-3" /> ONLINE</span>
                    }
                  </div>
                  <textarea
                    placeholder="Maintenance message..." value={maintenanceMsg}
                    onChange={e => setMaintenanceMsg(e.target.value)}
                    className="w-full bg-background border border-border rounded-lg p-3 text-sm mb-3 outline-none focus:border-primary resize-none"
                    rows={2}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleMaintenanceToggle(true)} disabled={maintenancePending || maintenance?.enabled}
                      className="bg-destructive/20 text-destructive border border-destructive/50 hover:bg-destructive hover:text-white rounded-lg py-2 font-bold transition-all disabled:opacity-50 text-sm"
                    >ENABLE</button>
                    <button
                      onClick={() => handleMaintenanceToggle(false)} disabled={maintenancePending || !maintenance?.enabled}
                      className="bg-green-500/20 text-green-500 border border-green-500/50 hover:bg-green-500 hover:text-white rounded-lg py-2 font-bold transition-all disabled:opacity-50 text-sm"
                    >DISABLE</button>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-2xl p-6">
                  <h3 className="font-bold mb-4 flex items-center gap-2"><Smartphone className="w-4 h-4" /> UPI Payment ID</h3>
                  <p className="text-muted-foreground text-xs mb-3">This UPI ID is shown on the donate page and used to open payment apps.</p>
                  <input
                    type="text" placeholder="yourname@upi or phone@paytm"
                    value={upiId} onChange={e => setUpiId(e.target.value)}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:border-primary mb-3"
                  />
                  <button
                    onClick={handleSaveUpi} disabled={upiSaving || !upiId.trim()}
                    className="w-full bg-primary text-white font-bold rounded-lg py-2 hover:bg-primary/90 transition-colors disabled:opacity-50 text-sm"
                  >
                    {upiSaving ? "Saving..." : "Save UPI ID"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Users */}
          {activeTab === "users" && (
            <div>
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Users className="w-5 h-5 text-primary" /> Registered Users ({users?.length || 0})</h2>
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-white/5 text-muted-foreground text-sm uppercase tracking-wider">
                      <tr>
                        <th className="p-4 font-medium">ID</th>
                        <th className="p-4 font-medium">Name</th>
                        <th className="p-4 font-medium">Email</th>
                        <th className="p-4 font-medium">Joined</th>
                        <th className="p-4 font-medium">Tracked</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-sm">
                      {usersLoading ? (
                        <tr><td colSpan={5} className="p-8 text-center"><LoadingSpinner /></td></tr>
                      ) : users?.map(u => (
                        <tr key={u.id} className="hover:bg-white/5 transition-colors">
                          <td className="p-4 text-muted-foreground">#{u.id}</td>
                          <td className="p-4 font-bold">{u.name}</td>
                          <td className="p-4 text-muted-foreground">{u.email}</td>
                          <td className="p-4">{format(new Date(u.createdAt), "MMM d, yyyy")}</td>
                          <td className="p-4"><span className="bg-primary/20 text-primary px-2 py-1 rounded font-bold">{u.trackedCount}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Donations */}
          {activeTab === "donations" && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2"><Database className="w-5 h-5 text-accent" /> Donation Ledger</h2>
                <div className="bg-accent/20 text-accent px-4 py-2 rounded-full font-bold">
                  Total: ₹{donations?.reduce((a, d) => a + d.amount, 0) || 0}
                </div>
              </div>
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-white/5 text-muted-foreground text-sm uppercase tracking-wider">
                      <tr>
                        <th className="p-4 font-medium">Date</th>
                        <th className="p-4 font-medium">Amount</th>
                        <th className="p-4 font-medium">User</th>
                        <th className="p-4 font-medium">Name</th>
                        <th className="p-4 font-medium">Message</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-sm">
                      {donationsLoading ? (
                        <tr><td colSpan={5} className="p-8 text-center"><LoadingSpinner /></td></tr>
                      ) : donations?.map(d => (
                        <tr key={d.id} className="hover:bg-white/5 transition-colors">
                          <td className="p-4 text-muted-foreground whitespace-nowrap">{format(new Date(d.createdAt), "MMM d, HH:mm")}</td>
                          <td className="p-4 font-bold text-green-400">₹{d.amount}</td>
                          <td className="p-4 text-muted-foreground">{d.userId ? `#${d.userId}` : "Guest"}</td>
                          <td className="p-4">{d.name || "Anonymous"}</td>
                          <td className="p-4 max-w-[200px] truncate italic text-muted-foreground">{d.message || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Feedback */}
          {activeTab === "feedback" && (
            <div>
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><MessageSquare className="w-5 h-5 text-purple-400" /> User Feedback ({feedback.length})</h2>
              {feedbackLoading ? <LoadingSpinner /> : (
                <div className="space-y-4">
                  {feedback.length === 0 && <p className="text-muted-foreground">No feedback yet.</p>}
                  {feedback.map(f => (
                    <div key={f.id} className="bg-card border border-border rounded-2xl p-5">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <span className="font-bold text-white">{f.name || "Anonymous"}</span>
                          {f.email && <span className="text-muted-foreground text-sm ml-2">({f.email})</span>}
                        </div>
                        <div className="flex items-center gap-3">
                          {f.rating && (
                            <div className="flex gap-0.5">
                              {[1,2,3,4,5].map(s => (
                                <Star key={s} className={`w-4 h-4 ${f.rating >= s ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground"}`} />
                              ))}
                            </div>
                          )}
                          <span className="text-muted-foreground text-xs">{format(new Date(f.createdAt), "MMM d, HH:mm")}</span>
                        </div>
                      </div>
                      <p className="text-white/80 italic">"{f.message}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Settings */}
          {activeTab === "settings" && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Settings</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-card border border-border rounded-2xl p-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2"><Smartphone className="w-4 h-4 text-green-400" /> UPI Payment ID</h3>
                  <p className="text-muted-foreground text-xs mb-4">This UPI ID appears on the donate page. Users click "Pay via UPI" and it opens their payment app directly.</p>
                  <input
                    type="text" placeholder="e.g. yourname@paytm or 9876543210@upi"
                    value={upiId} onChange={e => setUpiId(e.target.value)}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-white outline-none focus:border-primary mb-3"
                  />
                  <button
                    onClick={handleSaveUpi} disabled={upiSaving || !upiId.trim()}
                    className="w-full bg-primary text-white font-bold rounded-lg py-2.5 hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    {upiSaving ? "Saving..." : "Save UPI ID"}
                  </button>
                </div>

                <div className="bg-card border border-border rounded-2xl p-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2"><Power className="w-4 h-4 text-destructive" /> Maintenance Mode</h3>
                  <p className="text-muted-foreground text-xs mb-4">When enabled, users see a maintenance page instead of the app.</p>
                  <textarea
                    placeholder="Maintenance message shown to users..."
                    value={maintenanceMsg} onChange={e => setMaintenanceMsg(e.target.value)}
                    className="w-full bg-background border border-border rounded-lg p-3 text-sm mb-3 outline-none focus:border-primary resize-none"
                    rows={3}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleMaintenanceToggle(true)} disabled={maintenancePending || maintenance?.enabled}
                      className="bg-destructive/20 text-destructive border border-destructive/50 hover:bg-destructive hover:text-white rounded-lg py-2 font-bold transition-all disabled:opacity-50 text-sm"
                    >ENABLE</button>
                    <button
                      onClick={() => handleMaintenanceToggle(false)} disabled={maintenancePending || !maintenance?.enabled}
                      className="bg-green-500/20 text-green-500 border border-green-500/50 hover:bg-green-500 hover:text-white rounded-lg py-2 font-bold transition-all disabled:opacity-50 text-sm"
                    >DISABLE</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: any; color: string }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5">
      <div className={`text-3xl font-bold ${color} mb-1`}>{value}</div>
      <div className="text-muted-foreground text-sm">{label}</div>
    </div>
  );
}
