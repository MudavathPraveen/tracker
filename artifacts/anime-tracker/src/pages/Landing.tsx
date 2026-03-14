import { useRef, useEffect, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { ChevronUp, Play, Tv, Star } from "lucide-react";

const TAGLINES = [
  "Your Universe of Anime.",
  "Track. Discover. Obsess.",
  "Every Episode Counted.",
  "Your Binge, Documented.",
];

export default function Landing() {
  const [, setLocation] = useLocation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [taglineIndex, setTaglineIndex] = useState(0);
  const [hasScrolledIn, setHasScrolledIn] = useState(false);
  const { scrollY } = useScroll({ container: containerRef });

  const bgScale = useTransform(scrollY, [0, 600], [1, 1.15]);
  const bgOpacity = useTransform(scrollY, [0, 300], [1, 0.3]);
  const titleY = useTransform(scrollY, [0, 400], [0, -120]);
  const titleOpacity = useTransform(scrollY, [0, 250], [1, 0]);
  const arrowOpacity = useTransform(scrollY, [0, 100], [1, 0]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTaglineIndex(i => (i + 1) % TAGLINES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const enterApp = (path = "/home") => {
    sessionStorage.setItem("tf_landing_seen", "1");
    setHasScrolledIn(true);
    setTimeout(() => setLocation(path), 600);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = () => {
      if (el.scrollTop > 400 && !hasScrolledIn) {
        enterApp("/home");
      }
    };
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, [hasScrolledIn, setLocation]);

  return (
    <div
      ref={containerRef}
      className="h-screen overflow-y-scroll overflow-x-hidden snap-y snap-mandatory"
      style={{ scrollSnapType: "y mandatory" }}
    >
      {/* LANDING SCREEN */}
      <div className="relative h-screen w-full flex flex-col items-center justify-center snap-start overflow-hidden">
        {/* Animated 3D BG */}
        <motion.div
          className="absolute inset-0 z-0"
          style={{ scale: bgScale, opacity: bgOpacity }}
        >
          <img
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`}
            alt="TrackFlix Hero"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/40" />
        </motion.div>

        {/* Floating anime poster cards in 3D */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          {[
            { top: "10%", left: "5%", rot: "-15deg", delay: 0 },
            { top: "20%", right: "8%", rot: "12deg", delay: 0.3 },
            { bottom: "20%", left: "3%", rot: "8deg", delay: 0.6 },
            { bottom: "15%", right: "5%", rot: "-10deg", delay: 0.9 },
            { top: "40%", left: "15%", rot: "-5deg", delay: 0.4 },
            { top: "35%", right: "15%", rot: "7deg", delay: 0.7 },
          ].map((pos, i) => (
            <motion.div
              key={i}
              className="absolute w-20 h-28 md:w-28 md:h-40 rounded-xl overflow-hidden shadow-2xl border border-white/10"
              style={{
                top: pos.top,
                left: (pos as any).left,
                right: (pos as any).right,
                bottom: (pos as any).bottom,
                rotate: pos.rot,
                transformStyle: "preserve-3d",
              } as any}
              initial={{ opacity: 0, y: 60, rotateY: 40 }}
              animate={{ opacity: 0.6, y: 0, rotateY: 0 }}
              transition={{ duration: 1, delay: pos.delay, ease: "easeOut" }}
            >
              <div className="w-full h-full bg-gradient-to-br from-primary/40 to-accent/40 backdrop-blur-sm flex items-center justify-center">
                <Tv className="w-8 h-8 text-white/40" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Main Content */}
        <motion.div
          className="relative z-10 text-center px-6 max-w-5xl mx-auto"
          style={{ y: titleY, opacity: titleOpacity }}
        >
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "backOut" }}
            className="flex items-center justify-center gap-3 mb-8"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-[0_0_40px_rgba(220,20,60,0.6)]">
              <Play fill="white" className="w-7 h-7 text-white ml-1" />
            </div>
            <span className="font-display font-black text-5xl md:text-6xl tracking-widest text-white drop-shadow-lg">
              TRACK<span className="text-primary">FLIX</span>
            </span>
          </motion.div>

          {/* Animated tagline */}
          <div className="h-12 flex items-center justify-center mb-10 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.p
                key={taglineIndex}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.5 }}
                className="text-2xl md:text-4xl text-white/90 font-light italic"
              >
                {TAGLINES[taglineIndex]}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Feature chips */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-wrap gap-3 justify-center mb-12"
          >
            {["Track Episodes", "Calculate Watch Time", "Share Stats", "Discover Anime", "Admin Dashboard"].map(f => (
              <span key={f} className="px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm text-white/80 text-sm border border-white/10 flex items-center gap-1.5">
                <Star className="w-3 h-3 text-primary fill-primary" /> {f}
              </span>
            ))}
          </motion.div>

          {/* CTA Button */}
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1 }}
            onClick={() => enterApp("/home")}
            className="px-10 py-4 bg-primary text-white text-lg font-bold rounded-2xl shadow-[0_0_40px_rgba(220,20,60,0.5)] hover:shadow-[0_0_60px_rgba(220,20,60,0.7)] hover:scale-105 transition-all duration-300 mr-4"
          >
            Enter TrackFlix
          </motion.button>
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.1 }}
            onClick={() => enterApp("/login")}
            className="px-10 py-4 bg-white/10 backdrop-blur-sm text-white text-lg font-bold rounded-2xl border border-white/20 hover:bg-white/20 transition-all duration-300"
          >
            Sign In
          </motion.button>

          {/* Made by */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="mt-10 text-white/40 text-sm tracking-widest uppercase"
          >
            Made by Jiraya Industries
          </motion.p>
        </motion.div>

        {/* Scroll up arrow */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
          style={{ opacity: arrowOpacity }}
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            className="flex flex-col items-center gap-2 text-white/60 cursor-pointer"
            onClick={() => {
              containerRef.current?.scrollBy({ top: 600, behavior: "smooth" });
            }}
          >
            <span className="text-xs tracking-widest uppercase font-medium">Scroll to Enter</span>
            <ChevronUp className="w-6 h-6 rotate-180" />
          </motion.div>
        </motion.div>

        {/* Transition overlay */}
        <AnimatePresence>
          {hasScrolledIn && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 z-50 bg-background"
              transition={{ duration: 0.6 }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
