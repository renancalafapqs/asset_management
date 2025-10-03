'use client'

import Animate from "@/components/layout/animate";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <Animate>
      {children}
    </Animate>
  )
}