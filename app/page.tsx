"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { LoginForm } from "@/components/login-form"
import { useAuth, useProfile } from "@/lib/hooks"
import Image from "next/image"
import { getProfileForEmail } from "@/lib/storage"

export default function HomePage() {
  const router = useRouter()
  const { authenticated, loading: authLoading, login } = useAuth()
  const { createProfile } = useProfile()

  useEffect(() => {
    if (!authLoading && authenticated) {
      router.push("/dashboard")
    }
  }, [authenticated, authLoading, router])

  const handleLogin = (username: string, email: string, avatar: string | null) => {
    const existingProfile = getProfileForEmail(email)

    createProfile({
      username,
      email,
      avatar,
      joinDate: existingProfile?.joinDate || new Date().toISOString(),
    })
    login()
    router.push("/dashboard")
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (authenticated) {
    return null
  }

  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Logo and Title */}
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl overflow-hidden mx-auto mb-4">
            <Image
              src="/logo.png"
              alt="LeetCode Tracker"
              width={64}
              height={64}
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="text-3xl font-bold text-cream">LeetCode Tracker</h1>
          <p className="text-muted-foreground mt-2">Track your brain-stretch runs</p>
        </div>

        {/* Login Form */}
        <LoginForm onLogin={handleLogin} />
      </div>
    </main>
  )
}
