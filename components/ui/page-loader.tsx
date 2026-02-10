"use client"

import { Spinner } from "./spinner"
import { cn } from "@/lib/utils"

interface PageLoaderProps {
  className?: string
  size?: "sm" | "md" | "lg"
  message?: string
}

export function PageLoader({ className, size = "lg", message = "Cargando..." }: PageLoaderProps) {
  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center min-h-[400px] w-full",
        className
      )}
    >
      <div className="flex flex-col items-center gap-4">
        <Spinner className={cn("text-primary", sizeClasses[size])} />
        {message && <p className="text-sm text-muted-foreground">{message}</p>}
      </div>
    </div>
  )
}
