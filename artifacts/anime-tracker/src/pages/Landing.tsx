import { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { Play, Star, TrendingUp, List } from "lucide-react";

const TAGLINES = [
  "Your Universe of Anime.",
  "Track. Discover. Obsess.",
  "Every Episode Counted.",
  "Your Binge, Documented.",
];

const FEATURES = [
  { icon: <List className="w-5 h-5" />, title: "My List", desc: "Track everything you watch" },
  { icon: <TrendingUp className="w-5 h-5" />, title: "Discover", desc: "Top trending anime daily" },
  { icon: <Star className="w-5 h-5" />, title: "Stats", desc: "Hours watched, episodes done" },
];

// Simple animated particles
function Particles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 30 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: Math.random() * 4 + 1,
            height: Math.random() * 4 + 1,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: i % 3 === 0 ? "rgba(220,20,60,0.6)" : i % 3 === 1 ? "rgba(147,51,234,0.4)" : "rgba(255,255,255,0.3)",
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.3, 1, 0.3],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 4,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

export default function Landing() {
  const [, setLocation] = useLocation();
  const [taglineIndex, setTaglineIndex] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setTaglineIndex(i => (i + 1) % TAGLINES.length);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  const enterApp = (path = "/home") => {
    sessionStorage.setItem("tf_landing_seen", "1");
    setExiting(true);
    setTimeout(() => setLocation(path), 600);
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-[#030305] flex flex-col items-center justify-center relative overflow-hidden"
    >
      {/* Gradient blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/15 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[160px]" />
      </div>

      <Particles />

      {/* Radial grid lines */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "40px 40px" }}
      />

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-3xl mx-auto">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
          className="flex items-center justify-center gap-4 mb-8"
        >
          <motion.div
            animate={{ boxShadow: ["0 0 20px rgba(220,20,60,0.4)", "0 0 50px rgba(220,20,60,0.7)", "0 0 20px rgba(220,20,60,0.4)"] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center"
          >
            <Play fill="white" className="w-8 h-8 text-white ml-1" />
          </motion.div>
          <h1 className="text-6xl md:text-7xl font-display font-black tracking-wider text-white">
            TRACK<span className="text-primary">FLIX</span>
          </h1>
        </motion.div>

        {/* Animated tagline */}
        <div className="h-10 overflow-hidden mb-10">
          <AnimatePresence mode="wait">
            <motion.p
              key={taglineIndex}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -30, opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="text-xl md:text-2xl text-white/70 italic font-light"
            >
              {TAGLINES[taglineIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex gap-4 justify-center flex-wrap mb-12"
        >
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl px-5 py-3 flex items-center gap-3 hover:bg-white/10 transition-colors"
            >
              <span className="text-primary">{f.icon}</span>
              <div className="text-left">
                <div className="text-white text-sm font-bold">{f.title}</div>
                <div className="text-muted-foreground text-xs">{f.desc}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="flex gap-4 justify-center flex-wrap"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => enterApp("/home")}
            className="px-10 py-4 bg-primary text-white text-lg font-bold rounded-2xl shadow-[0_0_40px_rgba(220,20,60,0.5)] hover:shadow-[0_0_60px_rgba(220,20,60,0.7)] transition-all"
          >
            Get Started
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => enterApp("/login")}
            className="px-10 py-4 bg-white/10 backdrop-blur-sm text-white text-lg font-bold rounded-2xl border border-white/20 hover:bg-white/20 transition-all"
          >
            Sign In
          </motion.button>
        </motion.div>

        {/* Branding */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          className="text-muted-foreground/50 text-xs mt-12 tracking-widest uppercase"
        >
          Made by Jiraya Industries
        </motion.p>
      </div>
    </motion.div>
  );
}
