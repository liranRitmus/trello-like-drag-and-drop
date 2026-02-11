import { useState, useEffect } from 'react'
import type { Board } from '../types/index'

export function useLocalStorage(
  key: string,
  defaultValue: Board
): [Board, (value: Board) => void] {
  const [boardState, setBoardState] = useState<Board>(() => {
    // Load from localStorage on mount
    try {
      const stored = localStorage.getItem(key)
      return stored ? JSON.parse(stored) : defaultValue
    } catch {
      // If localStorage read fails, fall back to default
      return defaultValue
    }
  })

  // Persist to localStorage whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(boardState))
    } catch {
      // Silently fail if localStorage is unavailable
      console.warn(`Failed to save to localStorage key "${key}"`)
    }
  }, [key, boardState])

  return [boardState, setBoardState]
}
