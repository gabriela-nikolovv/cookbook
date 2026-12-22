import type { Category } from '../types/recipe'

export const categoryLabel: Record<Category, string> = { sweet: 'Sweet', savory: 'Savory' }

export function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return [hours && `${hours} h`, (minutes || !hours) && `${minutes} min`].filter(Boolean).join(' ')
}

export function formatTimer(seconds: number): string {
  return seconds % 60 === 0 ? formatMinutes(seconds / 60) : `${Math.floor(seconds / 60)} min ${seconds % 60} s`
}

/** A running timer: 4:05 or 1:02:00. */
export function formatClock(total: number): string {
  const two = (n: number) => String(n).padStart(2, '0')
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor(total / 60) % 60
  return hours ? `${hours}:${two(minutes)}:${two(total % 60)}` : `${minutes}:${two(total % 60)}`
}
