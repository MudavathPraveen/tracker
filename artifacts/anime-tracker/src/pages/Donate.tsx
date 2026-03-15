import { useState, useEffect } from "react";
import { useCreateDonation, useGetDonations } from "@workspace/api-client-react";
import { Heart, Smartphone, CheckCircle2, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useLocation } from "wouter";

const AMOUNTS = [50, 100, 200, 500];

export default function Donate() {
  const [, setLocation] = useLocation();
  const [amount, setAmount] = useState<number>(100);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [upiId, setUpiId] = useState("");
  const [step, setStep] = useState<"select" | "paying" | "confirm" | "done">("select");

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

  const handleUpiPay = () => {
    if (!upiId) {
      toast({ title: "UPI not configured yet", variant: "destructive" });
      return;
    }
    if (!finalAmount || finalAmount < 1) return;

    const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent("TrackFlix")}&am=${finalAmount}&cu=INR&tn=${encodeURIComponent(name ? `Donation from ${name}` : "TrackFlix Donation")}`;
    setStep("paying");
    window.location.href = upiLink;
  };

  const handleConfirmPayment = () => {
    createDonation({
      data: { amount: finalAmount, name: name || undefined, message: message || undefined }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/donations"] });
        setStep("done");
        toast({ title: "Thank you for your donation! ❤️" });
      },
      onError: () => {
        toast({ title: "Could not record donation. Please try again.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="min-h-screen pt-20 pb-20 px-4 md:px-6">
      <div className="max-w-6xl mx-auto">
        {/* Back */}
        <button onClick={() => setLocation("/home")} className="flex items-center gap-2 text-muted-foreground hover:text-white transition-colors mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Left: Donate Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border p-6 md:p-8 rounded-3xl shadow-2xl relative overflow-hidden"
          >
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-primary/20 blur-[100px] rounded-full pointer-events-none" />

            <Heart className="w-10 h-10 text-primary fill-primary mb-5 drop-shadow-[0_0_15px_rgba(220,20,60,0.5)]" />
            <h1 className="text-3xl font-display font-bold text-white mb-2">Support TrackFlix</h1>
            <p className="text-muted-foreground mb-7 text-sm">Help keep the servers running and ad-free. Every rupee counts!</p>

            <AnimatePresence mode="wait">
              {/* STEP 1: Select amount + details */}
              {(step === "select" || step === "paying") && (
                <motion.div key="select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5 relative z-10">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">Select Amount (₹)</label>
                    <div className="grid grid-cols-4 gap-2 mb-3">
                      {AMOUNTS.map(amt => (
                        <button key={amt} type="button"
                          onClick={() => { setAmount(amt); setCustomAmount(""); }}
                          className={`py-3 rounded-xl font-bold transition-all text-sm ${amount === amt && !customAmount ? "bg-primary text-white shadow-[0_0_15px_rgba(220,20,60,0.4)] scale-105" : "bg-white/5 text-white hover:bg-white/10"}`}
                        >₹{amt}</button>
                      ))}
                    </div>
                    <input type="number" placeholder="Custom amount..." value={customAmount}
                      onChange={e => { setCustomAmount(e.target.value); setAmount(0); }}
                      className="w-full bg-background border border-border focus:border-primary outline-none rounded-xl px-4 py-3 text-white placeholder:text-muted-foreground text-sm transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Name (Optional)</label>
                      <input type="text" placeholder="Anonymous" value={name} onChange={e => setName(e.target.value)}
                        className="w-full bg-background border border-border focus:border-primary outline-none rounded-xl px-4 py-3 text-white text-sm transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Message (Optional)</label>
                      <input type="text" placeholder="Keep it going!" value={message} onChange={e => setMessage(e.target.value)}
                        className="w-full bg-background border border-border focus:border-primary outline-none rounded-xl px-4 py-3 text-white text-sm transition-all"
                      />
                    </div>
                  </div>

                  {upiId ? (
                    <div className="space-y-3">
                      <motion.button
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                        onClick={handleUpiPay}
                        disabled={!finalAmount || finalAmount < 1}
                        className="w-full py-4 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold text-base hover:shadow-[0_0_20px_rgba(34,197,94,0.4)] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                      >
                        <Smartphone className="w-5 h-5" />
                        Pay ₹{finalAmount || 0} via UPI App
                      </motion.button>
                      <p className="text-xs text-muted-foreground text-center">Opens PhonePe, GPay, Paytm or any UPI app</p>
                      
                      {step === "paying" && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                          className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 text-center"
                        >
                          <p className="text-yellow-400 font-bold mb-1 text-sm">Did you complete the payment?</p>
                          <p className="text-muted-foreground text-xs mb-3">Click below only after your payment is successful.</p>
                          <button onClick={handleConfirmPayment} disabled={isPending}
                            className="px-6 py-2.5 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition-colors text-sm disabled:opacity-50 flex items-center gap-2 mx-auto"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            {isPending ? "Recording..." : "Yes, I Paid!"}
                          </button>
                        </motion.div>
                      )}
                    </div>
                  ) : (
                    <div className="w-full py-4 rounded-xl bg-white/5 border border-border text-muted-foreground text-center font-medium text-sm">
                      Payment not configured yet
                    </div>
                  )}
                </motion.div>
              )}

              {/* STEP 2: Done */}
              {step === "done" && (
                <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-8 gap-5">
                  <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle2 className="w-10 h-10 text-green-400" />
                  </div>
                  <div className="text-center">
                    <h3 className="text-2xl font-bold text-white mb-2">Thank You! ❤️</h3>
                    <p className="text-muted-foreground text-sm">Your donation of ₹{finalAmount} has been recorded. You're amazing!</p>
                  </div>
                  <button onClick={() => setStep("select")} className="px-6 py-2.5 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors text-sm">
                    Donate Again
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Right: Wall of Love */}
          <div>
            <h2 className="text-2xl font-display font-bold text-white mb-5">Wall of Love ❤️</h2>
            {isLoading ? <LoadingSpinner /> : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {recentDonations?.slice(0, 15).map((donation, i) => (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    key={donation.id}
                    className="bg-card/40 border border-white/5 p-4 rounded-2xl flex gap-4"
                  >
                    <div className="w-9 h-9 rounded-full bg-primary/20 flex flex-shrink-0 items-center justify-center">
                      <Heart className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-bold text-white text-sm">{donation.name || "Anonymous"}</span>
                        <span className="text-green-400 font-bold text-xs">donated ₹{donation.amount}</span>
                      </div>
                      {donation.message && <p className="text-muted-foreground mt-1 italic text-xs">"{donation.message}"</p>}
                    </div>
                  </motion.div>
                ))}
                {recentDonations?.length === 0 && <p className="text-muted-foreground text-sm">Be the first to show some love!</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
