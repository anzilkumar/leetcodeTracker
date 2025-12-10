// Storage utility functions for localStorage operations
// All data is stored locally on the user's device

export interface Problem {
  id: string
  serialNumber: number
  name: string
  problemNumber: string
  topics: string[]
  status: "Completed" | "In progress" | "Completed with help"
  level: "Easy" | "Medium" | "Hard"
  date: string
  notes: string
}

export interface UserProfile {
  username: string
  email: string
  avatar: string | null
  joinDate: string
}

export interface RegisteredUser {
  email: string
  username: string
  pin: string
  lastLogin: string
}

const PROBLEMS_KEY = "leetcodeProblems"
const PROFILE_KEY = "leetcodeUserProfile"
const AUTH_KEY = "leetcodeAuthStatus"
const REGISTERED_USERS_KEY = "leetcodeRegisteredUsers"
const USER_PIN_KEY = "leetcodeUserPin"
const CURRENT_USER_KEY = "leetcodeCurrentUser"

export function getCurrentUserEmail(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(CURRENT_USER_KEY)
}

export function setCurrentUserEmail(email: string): void {
  if (typeof window === "undefined") return
  localStorage.setItem(CURRENT_USER_KEY, email.toLowerCase())
}

export function clearCurrentUserEmail(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem(CURRENT_USER_KEY)
}

function getProblemsKeyForEmail(email: string): string {
  return `${PROBLEMS_KEY}_${email.toLowerCase()}`
}

// Problem storage functions - now per-user
export function getProblems(): Problem[] {
  if (typeof window === "undefined") return []
  const email = getCurrentUserEmail()
  if (!email) return []
  const key = getProblemsKeyForEmail(email)
  const data = localStorage.getItem(key)
  return data ? JSON.parse(data) : []
}

export function saveProblems(problems: Problem[]): void {
  if (typeof window === "undefined") return
  const email = getCurrentUserEmail()
  if (!email) return
  const key = getProblemsKeyForEmail(email)
  localStorage.setItem(key, JSON.stringify(problems))
}

export function addProblem(problem: Omit<Problem, "id" | "serialNumber">): Problem {
  const problems = getProblems()
  const newProblem: Problem = {
    ...problem,
    id: crypto.randomUUID(),
    serialNumber: problems.length + 1,
  }
  problems.push(newProblem)
  saveProblems(problems)
  return newProblem
}

export function updateProblem(id: string, updates: Partial<Problem>): void {
  const problems = getProblems()
  const index = problems.findIndex((p) => p.id === id)
  if (index !== -1) {
    problems[index] = { ...problems[index], ...updates }
    saveProblems(problems)
  }
}

export function deleteProblem(id: string): void {
  let problems = getProblems()
  problems = problems.filter((p) => p.id !== id)
  // Recalculate serial numbers
  problems = problems.map((p, index) => ({ ...p, serialNumber: index + 1 }))
  saveProblems(problems)
}

// User profile storage functions
export function getProfile(): UserProfile | null {
  if (typeof window === "undefined") return null
  const data = localStorage.getItem(PROFILE_KEY)
  return data ? JSON.parse(data) : null
}

export function saveProfile(profile: UserProfile): void {
  if (typeof window === "undefined") return
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
}

export function updateProfile(updates: Partial<UserProfile>): void {
  const profile = getProfile()
  if (profile) {
    saveProfile({ ...profile, ...updates })
  }
}

// Auth status functions
export function isLoggedIn(): boolean {
  if (typeof window === "undefined") return false
  return localStorage.getItem(AUTH_KEY) === "true"
}

export function setLoggedIn(status: boolean): void {
  if (typeof window === "undefined") return
  if (status) {
    localStorage.setItem(AUTH_KEY, "true")
  } else {
    localStorage.removeItem(AUTH_KEY)
    clearCurrentUserEmail()
  }
}

// Registered users management functions
export function getRegisteredUsers(): RegisteredUser[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(REGISTERED_USERS_KEY)
  return data ? JSON.parse(data) : []
}

export function findUserByEmail(email: string): RegisteredUser | null {
  const users = getRegisteredUsers()
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null
}

export function registerUser(user: RegisteredUser): void {
  if (typeof window === "undefined") return
  const users = getRegisteredUsers()
  const existingIndex = users.findIndex((u) => u.email.toLowerCase() === user.email.toLowerCase())
  if (existingIndex >= 0) {
    users[existingIndex] = user
  } else {
    users.push(user)
  }
  localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users))
}

export function updateUserLastLogin(email: string): void {
  const users = getRegisteredUsers()
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase())
  if (user) {
    user.lastLogin = new Date().toISOString()
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users))
  }
}

export function verifyUserPin(email: string, pin: string): boolean {
  const user = findUserByEmail(email)
  return user?.pin === pin
}

export function updateRegisteredUsername(email: string, newUsername: string): void {
  if (typeof window === "undefined") return
  const users = getRegisteredUsers()
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase())
  if (user) {
    user.username = newUsername
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users))
  }
}

export function getProfileKeyForEmail(email: string): string {
  return `${PROFILE_KEY}_${email.toLowerCase()}`
}

export function getProfileForEmail(email: string): UserProfile | null {
  if (typeof window === "undefined") return null
  const key = getProfileKeyForEmail(email)
  const data = localStorage.getItem(key)
  return data ? JSON.parse(data) : null
}

export function saveProfileForEmail(email: string, profile: UserProfile): void {
  if (typeof window === "undefined") return
  const key = getProfileKeyForEmail(email)
  localStorage.setItem(key, JSON.stringify(profile))
  // Also save to main profile key for current session
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
}

// Statistics computation from problem list
export function computeStats(problems: Problem[]) {
  const total = problems.length
  const completed = problems.filter((p) => p.status === "Completed" || p.status === "Completed with help").length
  const inProgress = problems.filter((p) => p.status === "In progress").length
  const completedWithHelp = problems.filter((p) => p.status === "Completed with help").length

  const easy = problems.filter((p) => p.level === "Easy").length
  const medium = problems.filter((p) => p.level === "Medium").length
  const hard = problems.filter((p) => p.level === "Hard").length

  // Calculate streak (consecutive days with at least one problem)
  const streak = calculateStreak(problems)

  return {
    total,
    completed,
    inProgress,
    completedWithHelp,
    easy,
    medium,
    hard,
    streak,
  }
}

function calculateStreak(problems: Problem[]): number {
  if (problems.length === 0) return 0

  // Get unique dates sorted in descending order
  const dates = [...new Set(problems.map((p) => p.date.split("T")[0]))].sort().reverse()

  if (dates.length === 0) return 0

  const today = new Date().toISOString().split("T")[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0]

  // Check if streak is current (today or yesterday)
  if (dates[0] !== today && dates[0] !== yesterday) return 0

  let streak = 1
  for (let i = 1; i < dates.length; i++) {
    const prevDate = new Date(dates[i - 1])
    const currDate = new Date(dates[i])
    const diffDays = Math.floor((prevDate.getTime() - currDate.getTime()) / 86400000)

    if (diffDays === 1) {
      streak++
    } else {
      break
    }
  }

  return streak
}

export function deleteUserAccount(email: string): void {
  if (typeof window === "undefined") return

  // Remove from registered users
  const users = getRegisteredUsers()
  const filteredUsers = users.filter((u) => u.email.toLowerCase() !== email.toLowerCase())
  localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(filteredUsers))

  // Remove email-specific profile
  const profileKey = getProfileKeyForEmail(email)
  localStorage.removeItem(profileKey)

  const problemsKey = getProblemsKeyForEmail(email)
  localStorage.removeItem(problemsKey)

  // Clear current session data
  localStorage.removeItem(PROFILE_KEY)
  localStorage.removeItem(AUTH_KEY)
  clearCurrentUserEmail()
}
