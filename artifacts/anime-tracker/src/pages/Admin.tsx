import { useState, useEffect } from "react";
import { useAdminLogin, useAdminGetUsers, useAdminGetDonations, useGetMaintenanceMode, useSetMaintenanceMode } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldAlert, Users, Database, Power, AlertTriangle, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useToast } from "@/hooks/use-toast";

export default function Admin() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [maintenanceMsg, setMaintenanceMsg] = useState("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { mutate: login, isPending: loginPending } = useAdminLogin();
  
  // Queries
  const { data: users, isLoading: usersLoading } = useAdminGetUsers({ query: { enabled: isAdmin } });
  const { data: donations, isLoading: donationsLoading } = useAdminGetDonations({ query: { enabled: isAdmin } });
  const { data: maintenance } = useGetMaintenanceMode();
  const { mutate: setMaintenance, isPending: maintenancePending } = useSetMaintenanceMode();

  // Check simple local storage for admin session persistence during dev
  useEffect(() => {
    if (localStorage.getItem("adminAuth") === "true") setIsAdmin(true);
  }, []);

  useEffect(() => {
    if (maintenance) setMaintenanceMsg(maintenance.message || "");
  }, [maintenance]);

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
      onError: () => {
        toast({ title: "Invalid Admin Credentials", variant: "destructive" });
      }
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
          <h1 className="text-2xl font-bold text-white text-center mb-8 uppercase tracking-widest">Restricted Area</h1>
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

  return (
    <div className="min-h-screen bg-[#05050A] text-white pt-24 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold flex items-center gap-3">
              <ShieldAlert className="text-destructive" /> SYSTEM ADMINISTRATION
            </h1>
            <p className="text-muted-foreground mt-2">Manage users, maintenance state, and finances.</p>
          </div>
          <button onClick={handleLogout} className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-bold transition-colors">
            Terminate Session
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Controls Panel */}
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-card border border-border p-6 rounded-2xl">
              <h2 className="text-xl font-bold mb-6 border-b border-border pb-4 flex items-center gap-2">
                <Power className="w-5 h-5" /> Maintenance Control
              </h2>
              
              <div className="bg-background rounded-xl p-4 border border-border mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold">Status</span>
                  {maintenance?.enabled ? (
                    <span className="text-destructive font-bold flex items-center gap-1"><AlertTriangle className="w-4 h-4"/> ENABLED</span>
                  ) : (
                    <span className="text-green-500 font-bold flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> ONLINE</span>
                  )}
                </div>
              </div>

              <textarea 
                placeholder="Custom maintenance message..."
                value={maintenanceMsg}
                onChange={e => setMaintenanceMsg(e.target.value)}
                className="w-full bg-background border border-border rounded-lg p-3 text-sm mb-4 outline-none focus:border-primary resize-none"
                rows={3}
              />

              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => handleMaintenanceToggle(true)}
                  disabled={maintenancePending || maintenance?.enabled}
                  className="bg-destructive/20 text-destructive border border-destructive/50 hover:bg-destructive hover:text-white rounded-lg py-2 font-bold transition-all disabled:opacity-50"
                >
                  ENABLE
                </button>
                <button 
                  onClick={() => handleMaintenanceToggle(false)}
                  disabled={maintenancePending || !maintenance?.enabled}
                  className="bg-green-500/20 text-green-500 border border-green-500/50 hover:bg-green-500 hover:text-white rounded-lg py-2 font-bold transition-all disabled:opacity-50"
                >
                  DISABLE
                </button>
              </div>
            </div>
          </div>

          {/* Tables Area */}
          <div className="lg:col-span-2 space-y-8">
            {/* Users */}
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-border bg-black/20">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" /> Registered Users
                </h2>
              </div>
              <div className="p-0 overflow-x-auto">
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
                        <td className="p-4">
                          <span className="bg-primary/20 text-primary px-2 py-1 rounded font-bold">{u.trackedCount}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Donations */}
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-border bg-black/20 flex justify-between items-center">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Database className="w-5 h-5 text-accent" /> Donation Ledger
                </h2>
                <div className="text-sm bg-accent/20 text-accent px-3 py-1 rounded-full font-bold">
                  Total: ₹{donations?.reduce((acc, d) => acc + d.amount, 0) || 0}
                </div>
              </div>
              <div className="p-0 overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-white/5 text-muted-foreground text-sm uppercase tracking-wider">
                    <tr>
                      <th className="p-4 font-medium">Date</th>
                      <th className="p-4 font-medium">Amount</th>
                      <th className="p-4 font-medium">User ID</th>
                      <th className="p-4 font-medium">Name</th>
                      <th className="p-4 font-medium">Message</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-sm">
                    {donationsLoading ? (
                      <tr><td colSpan={5} className="p-8 text-center"><LoadingSpinner /></td></tr>
                    ) : donations?.map(d => (
                      <tr key={d.id} className="hover:bg-white/5 transition-colors">
                        <td className="p-4 whitespace-nowrap text-muted-foreground">{format(new Date(d.createdAt), "MMM d, HH:mm")}</td>
                        <td className="p-4 font-bold text-green-400">₹{d.amount}</td>
                        <td className="p-4 text-muted-foreground">{d.userId ? `#${d.userId}` : 'Guest'}</td>
                        <td className="p-4">{d.name || "Anonymous"}</td>
                        <td className="p-4 max-w-[200px] truncate italic text-muted-foreground">{d.message || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
