import { useState, useEffect } from "react";
import { useCreateDonation, useGetDonations } from "@workspace/api-client-react";
import { Heart, Smartphone, Copy, CheckCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const AMOUNTS = [50, 100, 200, 500];

export default function Donate() {
  const [amount, setAmount] = useState<number>(100);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [upiId, setUpiId] = useState("");
  const [copied, setCopied] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { mutate: createDonation, isPending } = useCreateDonation();
  const { data: recentDonations, isLoading } = useGetDonations();

  useEffect(() => {
    fetch("/api/settings/upi", { credentials: "include" })
      .then(r => r.json())
      .then(d => { if (d.upiId) setUpiId(d.upiId); })
      .catch(() => {});
  }, []);

  const finalAmount = customAmount ? parseInt(customAmount) : amount;

  const upiDeepLink = upiId
    ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent("TrackFlix")}&am=${finalAmount}&cu=INR&tn=${encodeURIComponent(name ? `Donation from ${name}` : "TrackFlix Donation")}`
    : "";

  const handleUpiPay = () => {
    if (!upiId) {
      toast({ title: "UPI not configured yet", variant: "destructive" });
      return;
    }
    createDonation({
      data: { amount: finalAmount, name: name || undefined, message: message || undefined }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/donations"] });
        window.location.href = upiDeepLink;
      },
      onError: () => {
        window.location.href = upiDeepLink;
      }
    });
  };

  const copyUpi = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen pt-24 pb-20 px-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left: Form */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border p-8 rounded-3xl shadow-2xl relative overflow-hidden"
          >
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-primary/20 blur-[100px] rounded-full pointer-events-none" />

            <Heart className="w-12 h-12 text-primary fill-primary mb-6 drop-shadow-[0_0_15px_rgba(220,20,60,0.5)]" />
            <h1 className="text-4xl font-display font-bold text-white mb-2">Support TrackFlix</h1>
            <p className="text-muted-foreground mb-8">Help keep the servers running and ad-free. Every contribution makes a huge difference!</p>

            <div className="space-y-6 relative z-10">
              {/* Amount picker */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">Select Amount (₹)</label>
                <div className="grid grid-cols-4 gap-3 mb-3">
                  {AMOUNTS.map(amt => (
                    <button
                      key={amt} type="button"
                      onClick={() => { setAmount(amt); setCustomAmount(""); }}
                      className={`py-3 rounded-xl font-bold transition-all ${
                        amount === amt && !customAmount
                          ? "bg-primary text-white shadow-[0_0_15px_rgba(220,20,60,0.4)] scale-105"
                          : "bg-white/5 text-white hover:bg-white/10"
                      }`}
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  placeholder="Or enter custom amount..."
                  value={customAmount}
                  onChange={e => { setCustomAmount(e.target.value); setAmount(0); }}
                  className="w-full bg-background border border-border focus:border-primary outline-none rounded-xl px-4 py-3 text-white placeholder:text-muted-foreground transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2 uppercase tracking-wider">Name (Optional)</label>
                  <input
                    type="text" placeholder="Anonymous" value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full bg-background border border-border focus:border-primary outline-none rounded-xl px-4 py-3 text-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2 uppercase tracking-wider">Message (Optional)</label>
                  <input
                    type="text" placeholder="Keep it going!" value={message}
                    onChange={e => setMessage(e.target.value)}
                    className="w-full bg-background border border-border focus:border-primary outline-none rounded-xl px-4 py-3 text-white transition-all"
                  />
                </div>
              </div>

              {/* UPI Pay Button */}
              {upiId ? (
                <div className="space-y-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleUpiPay}
                    disabled={!finalAmount || finalAmount < 1 || isPending}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold text-lg hover:shadow-[0_0_20px_rgba(34,197,94,0.4)] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    <Smartphone className="w-5 h-5" />
                    Pay ₹{finalAmount || 0} via UPI
                  </motion.button>
                  <p className="text-xs text-muted-foreground text-center">Opens PhonePe, GPay, Paytm or any UPI app</p>

                  {/* Copy UPI ID */}
                  <div className="flex items-center gap-2 bg-background border border-border rounded-xl px-4 py-3">
                    <span className="text-muted-foreground text-xs uppercase tracking-wider">UPI:</span>
                    <span className="text-white text-sm font-mono flex-1">{upiId}</span>
                    <button onClick={copyUpi} className="text-muted-foreground hover:text-white transition-colors">
                      {copied ? <CheckCheck className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="w-full py-4 rounded-xl bg-white/5 border border-border text-muted-foreground text-center font-medium">
                  Payment not configured yet
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Right: Wall of Love */}
        <div className="lg:pl-8">
          <h2 className="text-2xl font-display font-bold text-white mb-6">Wall of Love ❤️</h2>
          {isLoading ? (
            <LoadingSpinner />
          ) : (
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
              {recentDonations?.slice(0, 15).map((donation, i) => (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={donation.id}
                  className="bg-card/40 border border-white/5 p-5 rounded-2xl flex gap-4"
                >
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex flex-shrink-0 items-center justify-center">
                    <Heart className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-bold text-white">{donation.name || "Anonymous"}</span>
                      <span className="text-green-400 font-bold text-sm">donated ₹{donation.amount}</span>
                    </div>
                    {donation.message && (
                      <p className="text-muted-foreground mt-1 italic text-sm">"{donation.message}"</p>
                    )}
                  </div>
                </motion.div>
              ))}
              {recentDonations?.length === 0 && (
                <p className="text-muted-foreground">Be the first to show some love!</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
