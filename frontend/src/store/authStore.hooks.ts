"use client"

/**
 * Auth Store Hooks - Client-side React hooks
 * Безопасные селекторы для использования в клиентских компонентах
 */

import { useAuthStore } from "./authStore.base"
import type { User } from "@/types"

// Селектор гидрации - самый базовый
export const useHasHydrated = () => useAuthStore((s) => s?._hasHydrated ?? false)

export const useIsAuthenticated = () =>
  useAuthStore((s) => {
    if (!s) return false
    // Wait for hydration before returning authenticated state
    return s._hasHydrated ? Boolean(s.isAuthenticated) : false
  })

export const useUser = (): User | null =>
  useAuthStore((s) => {
    if (!s) return null
    return s._hasHydrated ? s.user : null
  })

export const useToken = (): string | null =>
  useAuthStore((s) => {
    if (!s) return null
    return s._hasHydrated ? s.token : null
  })

export const useUserPoints = (): number =>
  useAuthStore((s) => {
    if (!s || !s.user) return 0
    return s._hasHydrated ? (s.user.points ?? 0) : 0
  })