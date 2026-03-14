import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useRegister } from "@workspace/api-client-react";
import { Play } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { mutate: register, isPending } = useRegister();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register({ data: { name, email, password } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
        setLocation("/");
      },
      onError: (err: any) => {
        toast({ title: err.message || "Registration failed", variant: "destructive" });
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1920&q=80')] bg-cover bg-center opacity-10" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/95 to-background/50" />
      
      <div className="w-full max-w-md bg-black/60 backdrop-blur-2xl p-10 rounded-3xl border border-white/10 shadow-2xl relative z-10">
        <div className="flex justify-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center box-glow">
            <Play fill="currentColor" className="w-6 h-6 text-white ml-1" />
          </div>
        </div>
        
        <h1 className="text-3xl font-display font-bold text-white mb-8 text-center">Create Account</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input 
              type="text" 
              placeholder="Display Name" 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 focus:border-primary focus:bg-white/10 outline-none rounded-xl px-5 py-4 text-white transition-all"
            />
          </div>
          <div>
            <input 
              type="email" 
              placeholder="Email address" 
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-white/5 border border-white/10 focus:border-primary focus:bg-white/10 outline-none rounded-xl px-5 py-4 text-white transition-all"
            />
          </div>
          <div>
            <input 
              type="password" 
              placeholder="Password" 
              required
              minLength={6}
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 focus:border-primary focus:bg-white/10 outline-none rounded-xl px-5 py-4 text-white transition-all"
            />
          </div>
          
          <button 
            type="submit" 
            disabled={isPending}
            className="w-full py-4 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-all hover:shadow-[0_0_20px_rgba(220,20,60,0.5)] disabled:opacity-50"
          >
            {isPending ? "Creating account..." : "Sign Up"}
          </button>
        </form>
        
        <p className="mt-8 text-center text-muted-foreground">
          Already have an account? <Link href="/login" className="text-white hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
