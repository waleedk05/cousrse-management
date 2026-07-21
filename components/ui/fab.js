"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/helpers/cn";

export function FAB({ icon: Icon, label, className, ...props }) {
  return (
    <motion.button
      type="button"
      className={cn(
        "fixed bottom-6 right-6 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-lg",
        className,
      )}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.3 }}
      whileTap={{ scale: 0.98 }}
      {...props}
    >
      {Icon ? <Icon className="h-4 w-4" aria-hidden="true" /> : null}
      {label}
    </motion.button>
  );
}
