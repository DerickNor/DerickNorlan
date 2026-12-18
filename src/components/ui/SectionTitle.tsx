import { motion } from "motion/react";

export default function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <motion.h2
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="mb-10 text-3xl font-semibold tracking-tight md:text-4xl"
    >
      {children}
    </motion.h2>
  );
}
