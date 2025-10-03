'use client'

import { motion } from 'framer-motion'

export default function Animate({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ x: 20, y: 0, opacity: 0 }}
      animate={{ x: 0, y: 0, opacity: 1 }}
      // exit={{ y: 100, opacity: 0 }}
      transition={{ ease: 'easeInOut', duration: 0.6 }}
      className='h-full'
    >
      {children}
    </motion.div>
  )
}