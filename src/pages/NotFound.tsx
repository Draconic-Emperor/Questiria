import { AscensionMark } from "@/components/ascension";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Compass } from "lucide-react";
import { Link } from "react-router";

export default function NotFound() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="system-grid relative flex min-h-screen flex-col"
    >
      <div
        aria-hidden="true"
        className="aura-gold pointer-events-none absolute top-1/3 left-1/2 size-[28rem] -translate-x-1/2"
      />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <AscensionMark className="size-16" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="font-display mt-6 text-xs tracking-[0.35em] text-[#d4af37] uppercase"
        >
          System Error
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="font-display mt-2 text-5xl font-bold tracking-[0.1em] text-gold-gradient"
        >
          404
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground"
        >
          You have wandered beyond the mapped dungeon. This page does not exist
          — or has yet to be awakened.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="mt-8 flex flex-col gap-3 sm:flex-row"
        >
          <Button asChild size="lg" className="font-display tracking-[0.14em]">
            <Link to="/dashboard">
              <Compass className="size-4" aria-hidden="true" />
              Return to the System
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-[#d4af37]/40 bg-transparent hover:bg-[#d4af37]/10"
          >
            <Link to="/">Landing Page</Link>
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}
