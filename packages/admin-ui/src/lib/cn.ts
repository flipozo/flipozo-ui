import { cn as tvCn, type ClassValue } from 'tailwind-variants'

export function cn(...inputs: ClassValue[]): string {
  return tvCn(...inputs) ?? ''
}
