import { useState, useEffect } from "react";
import { useGetDonations } from "@workspace/api-client-react";
import { Heart, Smartphone, CheckCircle2, ArrowLeft, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useLocation } from "wouter";

const AMOUNTS = [50, 100, 200, 500];

export default function Donate() {
  const [, setLocation] = useLocation();
  const [amount, setAmount] = useState<number>(100);
  const [customAmount, setCustomAmount] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [upiId, setUpiId] = useState("");
  const [utrNumber, setUtrNumber] = useState("");
  const [step, setStep] = useState<"select" | "paying" | "done">("select");
  const [submitting, setSubmitting] = useState(false);
  const [utrError, setUtrError] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: recentDonations, isLoading } = useGetDonations();

  useEffect(() => {
    fetch("/api/settings/upi", { credentials: "include" })
      .then(r => r.json())
      .then(d => { if (d.upiId) setUpiId(d.upiId); })
      .catch(() => {});
  }, []);

  const finalAmount = customAmount ? parseInt(customAmount) : amount;

  const handleUpiPay = () => {
    if (!upiId) { toast({ title: "Payment not configured yet", variant: "destructive" }); return; }
    if (!finalAmount || finalAmount < 1) return;
    const link = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent("TrackFlix")}&am=${finalAmount}&cu=INR&tn=${encodeURIComponent(name ? `Donation from ${name}` : "TrackFlix Donation")}`;
    window.location.href = link;
    setTimeout(() => setStep("paying"), 1000);
  };

  const handleConfirmPayment = async () => {
    setUtrError("");
    const utr = utrNumber.trim();
    if (!utr || utr.length < 8) {
      setUtrError("Please enter a valid UTR / transaction reference number (minimum 8 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: finalAmount, name: name || undefined, message: message || undefined, utrNumber: utr }),
      });

      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["/api/donations"] });
        setStep("done");
        toast({ title: "Donation confirmed! Thank you ❤️" });
      } else {
        const data = await res.json();
        setUtrError(data.message || "Could not record donation.");
      }
    } catch {
      setUtrError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-20 px-4 md:px-6">
      <div className="max-w-6xl mx-auto">
        <button onClick={() => setLocation("/home")} className="flex items-center gap-2 text-muted-foreground hover:text-white transition-colors mb-6 text-sm mt-4">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Donate Form */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border p-6 md:p-8 rounded-3xl shadow-2xl relative overflow-hidden"
          >
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-primary/20 blur-[100px] rounded-full pointer-events-none" />
            <Heart className="w-10 h-10 text-primary fill-primary mb-5 drop-shadow-[0_0_15px_rgba(220,20,60,0.5)]" />
            <h1 className="text-3xl font-display font-bold text-white mb-2">Support TrackFlix</h1>
            <p className="text-muted-foreground mb-7 text-sm">Help keep the servers running. Every rupee counts!</p>

            <AnimatePresence mode="wait">
              {step === "select" && (
                <motion.div key="select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5 relative z-10">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">Amount (₹)</label>
                    <div className="grid grid-cols-4 gap-2 mb-3">
                      {AMOUNTS.map(amt => (
                        <button key={amt} onClick={() => { setAmount(amt); setCustomAmount(""); }}
                          className={`py-3 rounded-xl font-bold text-sm transition-all ${amount === amt && !customAmount ? "bg-primary text-white shadow-[0_0_15px_rgba(220,20,60,0.3)] scale-105" : "bg-white/5 text-white hover:bg-white/10"}`}
                        >₹{amt}</button>
                      ))}
                    </div>
                    <input type="number" placeholder="Custom amount..." value={customAmount}
                      onChange={e => { setCustomAmount(e.target.value); setAmount(0); }}
                      className="w-full bg-background border border-border focus:border-primary outline-none rounded-xl px-4 py-3 text-white text-sm transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input type="text" placeholder="Your name (Optional)" value={name} onChange={e => setName(e.target.value)}
                      className="w-full bg-background border border-border focus:border-primary outline-none rounded-xl px-4 py-3 text-white text-sm" />
                    <input type="text" placeholder="Message (Optional)" value={message} onChange={e => setMessage(e.target.value)}
                      className="w-full bg-background border border-border focus:border-primary outline-none rounded-xl px-4 py-3 text-white text-sm" />
                  </div>

                  {upiId ? (
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleUpiPay}
                      disabled={!finalAmount || finalAmount < 1}
                      className="w-full py-4 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold text-base hover:shadow-[0_0_20px_rgba(34,197,94,0.4)] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      <Smartphone className="w-5 h-5" /> Pay ₹{finalAmount || 0} via UPI
                    </motion.button>
                  ) : (
                    <div className="w-full py-4 rounded-xl bg-white/5 border border-border text-muted-foreground text-center text-sm">
                      Payment not configured yet
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground text-center">Opens PhonePe, GPay, Paytm or any UPI app</p>
                </motion.div>
              )}

              {step === "paying" && (
                <motion.div key="paying" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5 relative z-10">
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <Smartphone className="w-5 h-5 text-blue-400 flex-shrink-0" />
                      <p className="text-blue-300 font-bold text-sm">UPI app should have opened</p>
                    </div>
                    <p className="text-muted-foreground text-xs">Complete the ₹{finalAmount} payment in your UPI app. Once done, enter your UTR / transaction reference number below to confirm.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
                      UTR / Transaction Reference Number <span className="text-destructive">*</span>
                    </label>
                    <input type="text" value={utrNumber} onChange={e => { setUtrNumber(e.target.value); setUtrError(""); }}
                      placeholder="e.g. 507281234567 (found in UPI app)"
                      className="w-full bg-background border border-border focus:border-primary outline-none rounded-xl px-4 py-3 text-white text-sm transition-all"
                    />
                    {utrError && (
                      <div className="flex items-center gap-2 mt-2 text-destructive text-xs">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> {utrError}
                      </div>
                    )}
                    <p className="text-muted-foreground text-xs mt-1">Find this in your UPI app under "Transaction Details"</p>
                  </div>

                  <button onClick={handleConfirmPayment} disabled={submitting || !utrNumber.trim()}
                    className="w-full py-4 rounded-xl bg-green-500 text-white font-bold text-base hover:bg-green-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-3"
                  >
                    {submitting ? <><LoadingSpinner size={18} /> Confirming...</> : <><CheckCircle2 className="w-5 h-5" /> Confirm Payment</>}
                  </button>

                  <button onClick={() => setStep("select")} className="w-full py-2 text-muted-foreground hover:text-white transition-colors text-sm">
                    ← Back (didn't pay yet)
                  </button>
                </motion.div>
              )}

              {step === "done" && (
                <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-8 gap-5">
                  <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle2 className="w-10 h-10 text-green-400" />
                  </div>
                  <div className="text-center">
                    <h3 className="text-2xl font-bold text-white mb-2">Thank You! ❤️</h3>
                    <p className="text-muted-foreground text-sm">Your donation of ₹{finalAmount} has been verified and recorded.</p>
                  </div>
                  <button onClick={() => { setStep("select"); setUtrNumber(""); }} className="px-6 py-2.5 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors text-sm">
                    Donate Again
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Wall of Love */}
          <div>
            <h2 className="text-2xl font-display font-bold text-white mb-5">Wall of Love ❤️</h2>
            {isLoading ? <div className="flex justify-center py-8"><LoadingSpinner /></div> : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {recentDonations?.slice(0, 15).map((d, i) => (
                  <motion.div key={d.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="bg-card/40 border border-white/5 p-4 rounded-2xl flex gap-4"
                  >
                    <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <Heart className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-bold text-white text-sm">{d.name || "Anonymous"}</span>
                        <span className="text-green-400 font-bold text-xs">donated ₹{d.amount}</span>
                      </div>
                      {d.message && <p className="text-muted-foreground mt-1 italic text-xs">"{d.message}"</p>}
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
