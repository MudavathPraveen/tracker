import { useGetMe } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const PROTECTED_PATHS = ["/home", "/mylist", "/profile"];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { data: user, isLoading, isError } = useGetMe({ query: { retry: false } });

  const needsAuth = PROTECTED_PATHS.some(p => location === p || location.startsWith(p + "/"));

  useEffect(() => {
    if (isLoading) return;
    if (needsAuth && (isError || !user)) {
      sessionStorage.removeItem("tf_landing_seen");
      setLocation("/");
    }
  }, [user, isLoading, isError, needsAuth, setLocation]);

  if (isLoading && needsAuth) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingSpinner size={48} />
      </div>
    );
  }

  if (needsAuth && !isLoading && (isError || !user)) {
    return null;
  }

  return <>{children}</>;
}
