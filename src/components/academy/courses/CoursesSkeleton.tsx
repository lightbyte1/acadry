"use client";

import { motion } from "framer-motion";

function SkeletonCard({ delay }: { delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: "easeOut" }}
      className="bg-card flex flex-col overflow-hidden rounded-xl border shadow-sm"
    >
      <div className="bg-muted h-32 w-full animate-pulse" />
      <div className="flex flex-col gap-3 p-4">
        <div className="bg-muted h-4 w-3/4 animate-pulse rounded" />
        <div className="bg-muted h-3 w-full animate-pulse rounded" />
        <div className="bg-muted h-1.5 w-full animate-pulse rounded-full" />
        <div className="flex justify-between">
          <div className="bg-muted h-3 w-1/3 animate-pulse rounded" />
          <div className="bg-muted h-8 w-24 animate-pulse rounded-full" />
        </div>
      </div>
    </motion.div>
  );
}

export default function CoursesSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(280px,400px))] gap-4">
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} delay={i * 0.04} />
      ))}
    </div>
  );
}
