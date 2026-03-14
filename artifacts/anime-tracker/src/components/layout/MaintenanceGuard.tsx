import { useGetMaintenanceMode } from "@workspace/api-client-react";
import { ShieldAlert } from "lucide-react";
import { useLocation } from "wouter";

export function MaintenanceGuard({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data, isLoading } = useGetMaintenanceMode({
    query: {
      refetchInterval: 30000, // Check every 30s
      retry: false
    }
  });

  // Admin routes bypass maintenance
  if (location.startsWith("/admin")) {
    return <>{children}</>;
  }

  if (isLoading) return <>{children}</>;

  if (data?.enabled) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden">
        <img 
          src={`${import.meta.env.BASE_URL}images/maintenance-bg.png`}
          alt="Maintenance"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        
        <div className="relative z-10 max-w-lg mx-auto text-center px-6">
          <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-8 box-glow">
            <ShieldAlert className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-4 tracking-tight">
            We'll be right back.
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            {data.message || "AniTrack is currently undergoing scheduled maintenance to improve your experience."}
          </p>
          <div className="h-1 w-24 bg-primary mx-auto rounded-full box-glow" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
