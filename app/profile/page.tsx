"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { useAuth, useProfile, useProblems } from "@/lib/hooks"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Upload, Save, Calendar, Hash, Trash2, AlertTriangle, Lock } from "lucide-react"
import { deleteUserAccount, findUserByEmail } from "@/lib/storage"

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const day = date.getDate().toString().padStart(2, "0")
  const month = (date.getMonth() + 1).toString().padStart(2, "0")
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

export default function ProfilePage() {
  const router = useRouter()
  const { authenticated, loading: authLoading, logout } = useAuth()
  const { profile, loading: profileLoading, updateProfile } = useProfile()
  const { stats } = useProblems()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [username, setUsername] = useState("")
  const [saved, setSaved] = useState(false)

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteStep, setDeleteStep] = useState<"confirm" | "pin">("confirm")
  const [enteredPin, setEnteredPin] = useState("")
  const [deleteError, setDeleteError] = useState("")

  useEffect(() => {
    if (!authLoading && !authenticated) {
      router.push("/")
    }
  }, [authenticated, authLoading, router])

  useEffect(() => {
    if (profile) {
      setUsername(profile.username)
    }
  }, [profile])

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

  const handleSaveUsername = () => {
    if (username.trim()) {
      updateProfile({ username: username.trim() })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
  }

  const handleInitiateDelete = () => {
    setShowDeleteConfirm(true)
    setDeleteStep("confirm")
    setDeleteError("")
  }

  const handleProceedToPin = () => {
    setDeleteStep("pin")
  }

  const handleConfirmDelete = () => {
    if (!profile?.email) return

    const user = findUserByEmail(profile.email)
    if (!user || enteredPin !== user.pin) {
      setDeleteError("Incorrect PIN. Please try again.")
      return
    }

    deleteUserAccount(profile.email)
    logout()
    router.push("/")
  }

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false)
    setDeleteStep("confirm")
    setEnteredPin("")
    setDeleteError("")
  }

  if (authLoading || profileLoading) {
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
        <div className="max-w-2xl mx-auto space-y-6">
          <h1 className="text-2xl font-bold text-cream">Profile</h1>

          {/* Avatar Section */}
          <Card className="gradient-card border-border">
            <CardHeader>
              <CardTitle className="text-cream">Profile Photo</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <div className="relative group">
                <Avatar className="w-32 h-32 border-2 border-primary/30">
                  <AvatarImage src={profile.avatar || undefined} />
                  <AvatarFallback className="bg-primary/20 text-cream text-4xl">
                    {profile.username.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Upload className="w-8 h-8 text-white" />
                </button>
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="border-border text-foreground hover:bg-secondary"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Photo
              </Button>
            </CardContent>
          </Card>

          {/* User Info */}
          <Card className="gradient-card border-border">
            <CardHeader>
              <CardTitle className="text-cream">Account Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-cream-muted">
                  Username
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="bg-input border-border text-foreground"
                  />
                  <Button
                    onClick={handleSaveUsername}
                    disabled={username === profile.username}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    <Save className="w-4 h-4" />
                  </Button>
                </div>
                {saved && <p className="text-sm text-green-400">Username updated!</p>}
              </div>

              <div className="space-y-2">
                <Label className="text-cream-muted">Email</Label>
                <Input value={profile.email} disabled className="bg-input/50 border-border text-muted-foreground" />
                <p className="text-xs text-muted-foreground">Email cannot be changed</p>
              </div>
            </CardContent>
          </Card>

          {/* Stats Summary */}
          <Card className="gradient-card border-border">
            <CardHeader>
              <CardTitle className="text-cream">Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Hash className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-cream">{stats.total}</p>
                  <p className="text-sm text-muted-foreground">Total Problems Tracked</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-cream">{formatDate(profile.joinDate)}</p>
                  <p className="text-sm text-muted-foreground">Member Since</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="gradient-card border-border border-destructive/30">
            <CardHeader>
              <CardTitle className="text-destructive flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Danger Zone
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!showDeleteConfirm ? (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <p className="text-cream font-medium">Delete Account</p>
                    <p className="text-sm text-muted-foreground">Permanently delete your account and all data</p>
                  </div>
                  <Button variant="destructive" onClick={handleInitiateDelete} className="shrink-0">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Account
                  </Button>
                </div>
              ) : deleteStep === "confirm" ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30">
                    <p className="text-cream font-medium mb-2">Are you sure?</p>
                    <p className="text-sm text-muted-foreground">
                      This will permanently delete your account, all your tracked problems, and progress data. This
                      action cannot be undone.
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={handleCancelDelete}
                      className="flex-1 border-border bg-transparent"
                    >
                      Cancel
                    </Button>
                    <Button variant="destructive" onClick={handleProceedToPin} className="flex-1">
                      Continue
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-cream-muted">Enter your PIN to confirm deletion</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="Enter 4-digit PIN"
                        value={enteredPin}
                        onChange={(e) => setEnteredPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        maxLength={4}
                        className="pl-10 bg-input border-border text-foreground font-mono tracking-widest text-center"
                      />
                    </div>
                    {deleteError && <p className="text-sm text-destructive">{deleteError}</p>}
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={handleCancelDelete}
                      className="flex-1 border-border bg-transparent"
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={handleConfirmDelete}
                      disabled={enteredPin.length !== 4}
                      className="flex-1"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Forever
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
