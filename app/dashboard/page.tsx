"use client"

import type React from "react"

import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { StatsChart } from "@/components/stats-chart"
import { useAuth, useProfile, useProblems } from "@/lib/hooks"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { CheckCircle2, Clock, Flame, ArrowRight, Upload } from "lucide-react"

export default function DashboardPage() {
  const router = useRouter()
  const { authenticated, loading: authLoading, logout } = useAuth()
  const { profile, updateProfile } = useProfile()
  const { stats, loading: problemsLoading } = useProblems()
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!authLoading && !authenticated) {
      router.push("/")
    }
  }, [authenticated, authLoading, router])

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        updateProfile({ avatar: reader.result as string })
      }
      reader.readAsDataURL(file)
    }
  }

  if (authLoading || problemsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!authenticated || !profile) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation onLogout={handleLogout} />

      <main className="md:ml-64 pt-20 md:pt-8 px-4 md:px-8 pb-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Profile Card */}
          <Card className="gradient-card border-border overflow-hidden">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative group">
                  <Avatar className="w-20 h-20 border-2 border-primary/30">
                    <AvatarImage src={profile.avatar || undefined} />
                    <AvatarFallback className="bg-primary/20 text-cream text-2xl">
                      {profile.username.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Upload className="w-5 h-5 text-white" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </div>
                <div className="text-center sm:text-left">
                  <h2 className="text-2xl font-bold text-cream">{profile.username}</h2>
                  <p className="text-muted-foreground">{profile.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="gradient-card border-border">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-cream">{stats.total}</p>
                    <p className="text-xs text-muted-foreground">Total Problems</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="gradient-card border-border">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-cream">{stats.completed}</p>
                    <p className="text-xs text-muted-foreground">Completed</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="gradient-card border-border">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-cream">{stats.inProgress}</p>
                    <p className="text-xs text-muted-foreground">In Progress</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="gradient-card border-border">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
                    <Flame className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-cream">{stats.streak}</p>
                    <p className="text-xs text-muted-foreground">Day Streak</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Difficulty Stats */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="gradient-card border-border">
              <CardContent className="p-5 text-center">
                <p className="text-3xl font-bold text-green-400">{stats.easy}</p>
                <p className="text-sm text-muted-foreground">Easy</p>
              </CardContent>
            </Card>
            <Card className="gradient-card border-border">
              <CardContent className="p-5 text-center">
                <p className="text-3xl font-bold text-yellow-400">{stats.medium}</p>
                <p className="text-sm text-muted-foreground">Medium</p>
              </CardContent>
            </Card>
            <Card className="gradient-card border-border">
              <CardContent className="p-5 text-center">
                <p className="text-3xl font-bold text-red-400">{stats.hard}</p>
                <p className="text-sm text-muted-foreground">Hard</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <Card className="gradient-card border-border">
            <CardHeader>
              <CardTitle className="text-cream">Progress Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <StatsChart stats={stats} />
            </CardContent>
          </Card>

          {/* CTA */}
          <div className="flex justify-center">
            <Link href="/problems">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                Go to Problems
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
