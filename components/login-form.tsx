"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Mail, User, KeyRound, Loader2, ArrowRight, ArrowLeft, Lock, Sparkles } from "lucide-react"
import {
  findUserByEmail,
  registerUser,
  verifyUserPin,
  updateUserLastLogin,
  getProfileForEmail,
  saveProfileForEmail,
} from "@/lib/storage"

interface LoginFormProps {
  onLogin: (username: string, email: string, avatar: string | null) => void
}

type AuthStep = "email" | "welcome-back" | "signup" | "create-pin" | "verify-otp"

export function LoginForm({ onLogin }: LoginFormProps) {
  const [email, setEmail] = useState("")
  const [username, setUsername] = useState("")
  const [pin, setPin] = useState("")
  const [confirmPin, setConfirmPin] = useState("")
  const [otp, setOtp] = useState("")
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null)
  const [step, setStep] = useState<AuthStep>("email")
  const [loading, setLoading] = useState(false)
  const [existingUser, setExistingUser] = useState<{ username: string; email: string } | null>(null)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [typedText, setTypedText] = useState("")

  // Typing animation for welcome message
  useEffect(() => {
    if (step === "welcome-back" && existingUser) {
      const text = `Welcome back, ${existingUser.username}!`
      let index = 0
      setTypedText("")
      const interval = setInterval(() => {
        if (index < text.length) {
          setTypedText(text.slice(0, index + 1))
          index++
        } else {
          clearInterval(interval)
        }
      }, 50)
      return () => clearInterval(interval)
    }
  }, [step, existingUser])

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) return false
    return email.toLowerCase().endsWith("@gmail.com")
  }

  const generateOtp = (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString()
  }

  // Step 1: Check if email exists
  const handleEmailSubmit = () => {
    if (!email.trim()) {
      setErrors({ email: "Email is required" })
      return
    }
    if (!validateEmail(email)) {
      setErrors({ email: "Please enter a valid Gmail address" })
      return
    }

    setErrors({})
    setLoading(true)

    setTimeout(() => {
      const user = findUserByEmail(email)
      if (user) {
        const savedProfile = getProfileForEmail(email)
        const displayUsername = savedProfile?.username || user.username
        setExistingUser({ username: displayUsername, email: user.email })
        setStep("welcome-back")
      } else {
        setStep("signup")
      }
      setLoading(false)
    }, 500)
  }

  // Returning user: verify PIN
  const handlePinLogin = () => {
    if (pin.length !== 4) {
      setErrors({ pin: "PIN must be 4 digits" })
      return
    }

    if (!verifyUserPin(email, pin)) {
      setErrors({ pin: "Incorrect PIN. Try again." })
      return
    }

    setErrors({})
    updateUserLastLogin(email)

    const existingProfile = getProfileForEmail(email)
    if (existingProfile) {
      // Use saved profile data (includes avatar)
      onLogin(existingProfile.username, email, existingProfile.avatar)
    } else {
      onLogin(existingUser!.username, email, null)
    }
  }

  // New user: send OTP
  const handleSendOtp = () => {
    if (!username.trim()) {
      setErrors({ username: "Username is required" })
      return
    }

    setErrors({})
    setLoading(true)

    setTimeout(() => {
      const newOtp = generateOtp()
      setGeneratedOtp(newOtp)
      setStep("verify-otp")
      setLoading(false)
      console.log("Generated OTP:", newOtp)
    }, 1000)
  }

  // Verify OTP and proceed to PIN creation
  const handleVerifyOtp = () => {
    if (otp !== generatedOtp) {
      setErrors({ otp: "Invalid OTP. Please try again." })
      return
    }
    setErrors({})
    setStep("create-pin")
  }

  // Create PIN and complete signup
  const handleCreatePin = () => {
    if (pin.length !== 4) {
      setErrors({ pin: "PIN must be 4 digits" })
      return
    }
    if (pin !== confirmPin) {
      setErrors({ confirmPin: "PINs do not match" })
      return
    }

    registerUser({
      email,
      username,
      pin,
      lastLogin: new Date().toISOString(),
    })

    const newProfile = {
      username,
      email,
      avatar: null,
      joinDate: new Date().toISOString(),
    }
    saveProfileForEmail(email, newProfile)

    onLogin(username, email, null)
  }

  const handleBack = () => {
    setErrors({})
    if (step === "welcome-back" || step === "signup") {
      setStep("email")
      setPin("")
      setExistingUser(null)
    } else if (step === "verify-otp") {
      setStep("signup")
      setOtp("")
    } else if (step === "create-pin") {
      setStep("verify-otp")
      setPin("")
      setConfirmPin("")
    }
  }

  return (
    <Card className="w-full max-w-md gradient-card border-border overflow-hidden">
      <CardHeader className="text-center pb-4">
        <CardTitle className="text-2xl font-bold text-cream">
          {step === "email" && "Get Started"}
          {step === "welcome-back" && (
            <span className="flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Quick Sign In
            </span>
          )}
          {step === "signup" && "Create Account"}
          {step === "verify-otp" && "Verification"}
          {step === "create-pin" && "Secure Your Account"}
        </CardTitle>
        <p className="text-muted-foreground text-sm mt-2">
          {step === "email" && "Enter your email to continue"}
          {step === "welcome-back" && "Track your brain-stretch runs"}
          {step === "signup" && "Choose a username to get started"}
          {step === "verify-otp" && "Enter the code shown below to verify"}
          {step === "create-pin" && "Create a 4-digit PIN for quick sign-in"}
        </p>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Step: Email */}
        {step === "email" && (
          <>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-cream-muted">
                Gmail Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="yourname@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleEmailSubmit()}
                  className="pl-10 bg-input border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>

            <Button
              onClick={handleEmailSubmit}
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Continue
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </>
        )}

        {/* Step: Welcome Back - PIN Login */}
        {step === "welcome-back" && existingUser && (
          <>
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-cream" />
              </div>
              <p className="text-xl font-medium text-cream h-8">
                {typedText}
                <span className="animate-pulse">|</span>
              </p>
              <p className="text-sm text-muted-foreground mt-1">{existingUser.email}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pin" className="text-cream-muted">
                Your PIN
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="pin"
                  type="password"
                  placeholder="Enter your PIN"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  onKeyDown={(e) => e.key === "Enter" && handlePinLogin()}
                  maxLength={4}
                  className="pl-10 bg-input border-border text-foreground text-center font-mono text-base sm:text-lg placeholder:font-sans placeholder:not-italic placeholder:text-[10px] sm:placeholder:text-xs md:placeholder:text-sm placeholder:tracking-widest placeholder:text-muted-foreground"
                />
              </div>
              {errors.pin && <p className="text-sm text-destructive">{errors.pin}</p>}
            </div>

            <Button onClick={handlePinLogin} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
              Sign In
            </Button>

            <Button variant="ghost" onClick={handleBack} className="w-full text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Use different email
            </Button>
          </>
        )}

        {/* Step: Signup - New User */}
        {step === "signup" && (
          <>
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <p className="text-sm text-cream-muted">
                <Mail className="w-4 h-4 inline mr-2" />
                {email}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="username" className="text-cream-muted">
                Choose Username
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="username"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendOtp()}
                  className="pl-10 bg-input border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>
              {errors.username && <p className="text-sm text-destructive">{errors.username}</p>}
            </div>

            <Button
              onClick={handleSendOtp}
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending OTP...
                </>
              ) : (
                <>
                  Send Verification Code
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>

            <Button variant="ghost" onClick={handleBack} className="w-full text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Change email
            </Button>
          </>
        )}

        {/* Step: Verify OTP */}
        {step === "verify-otp" && (
          <>
            <div className="p-4 rounded-lg bg-green-500/20 border-2 border-green-500/50">
              <p className="text-sm text-green-400 font-medium text-center">Your verification code:</p>
              <div className="mt-3 p-3 bg-background/50 rounded-md text-center">
                <p className="text-3xl font-mono font-bold text-cream tracking-[0.5em]">{generatedOtp}</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="otp" className="text-cream-muted">
                Enter Code
              </Label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="otp"
                  placeholder="Enter 6-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  onKeyDown={(e) => e.key === "Enter" && handleVerifyOtp()}
                  maxLength={6}
                  className="pl-10 bg-input border-border text-foreground placeholder:text-muted-foreground font-mono tracking-widest text-center"
                />
              </div>
              {errors.otp && <p className="text-sm text-destructive">{errors.otp}</p>}
            </div>

            <Button onClick={handleVerifyOtp} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
              Verify & Continue
            </Button>

            <Button variant="ghost" onClick={handleBack} className="w-full text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </>
        )}

        {/* Step: Create PIN */}
        {step === "create-pin" && (
          <>
            <div className="text-center py-2">
              <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-3">
                <Lock className="w-6 h-6 text-green-400" />
              </div>
              <p className="text-sm text-muted-foreground">Create a 4-digit PIN for quick sign-in next time</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="create-pin" className="text-cream-muted">
                Create PIN
              </Label>
              <Input
                id="create-pin"
                type="password"
                placeholder="Enter your PIN"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                maxLength={4}
                className="pl-10 bg-input border-border text-foreground text-center font-mono text-base sm:text-lg placeholder:font-sans placeholder:not-italic placeholder:text-[10px] sm:placeholder:text-xs md:placeholder:text-sm placeholder:tracking-widest placeholder:text-muted-foreground"
              />
              {errors.pin && <p className="text-sm text-destructive">{errors.pin}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-pin" className="text-cream-muted">
                Confirm PIN
              </Label>
              <Input
                id="confirm-pin"
                type="password"
                placeholder="Confirm your PIN"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                onKeyDown={(e) => e.key === "Enter" && handleCreatePin()}
                maxLength={4}
                className="pl-10 bg-input border-border text-foreground text-center font-mono text-base sm:text-lg placeholder:font-sans placeholder:not-italic placeholder:text-[10px] sm:placeholder:text-xs md:placeholder:text-sm placeholder:tracking-widest placeholder:text-muted-foreground"
              />
              {errors.confirmPin && <p className="text-sm text-destructive">{errors.confirmPin}</p>}
            </div>

            <Button onClick={handleCreatePin} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
              Complete Setup
            </Button>

            <Button variant="ghost" onClick={handleBack} className="w-full text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  )
}
