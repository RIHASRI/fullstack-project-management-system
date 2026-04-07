import { motion } from 'framer-motion'
const MotionDiv = motion.div

export default function GlassCard({ className = '', children, delay = 0, hover = true }) {
  return (
    <MotionDiv
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay }}
      whileHover={hover ? { y: -4, scale: 1.01 } : undefined}
      className={`rounded-2xl border border-white/20 bg-white/70 p-4 shadow-lg shadow-slate-900/5 backdrop-blur-md dark:border-slate-700/60 dark:bg-slate-900/65 ${className}`}
    >
      {children}
    </MotionDiv>
  )
}

