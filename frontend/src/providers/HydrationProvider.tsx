"use client"

import type React from "react"

/**
 * Hydration Provider - Manual hydration for Zustand persist
 * Ensures proper SSR hydration for auth store
 */

import { useEffect, useState } from "react"
import { useAuthStore } from "@/store/authStore.base"

export function HydrationProvider({ children }: { children: React.ReactNode }) {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    // Set mounted state first
    setIsMounted(true)

    // Then trigger hydration
    useAuthStore.persist.rehydrate()
  }, [])

  // Don't render children until mounted on client
  if (!isMounted) {
    return null
  }

  return <>{children}</>
}