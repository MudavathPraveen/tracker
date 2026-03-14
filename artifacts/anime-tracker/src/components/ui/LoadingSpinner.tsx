import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function LoadingSpinner({ className, size = 24 }: { className?: string, size?: number }) {
  return (
    <div className={cn("flex justify-center items-center p-8", className)}>
      <Loader2 
        className="animate-spin text-primary" 
        style={{ width: size, height: size }} 
      />
    </div>
  );
}
