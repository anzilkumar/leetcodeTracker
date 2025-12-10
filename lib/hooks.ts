"use client"

import { useCallback } from "react"
import useSWR, { mutate } from "swr"
import {
  type Problem,
  type UserProfile,
  getProblems,
  addProblem as addProblemToStorage,
  updateProblem as updateProblemInStorage,
  deleteProblem as deleteProblemFromStorage,
  getProfile,
  saveProfile,
  updateProfile as updateProfileInStorage,
  isLoggedIn,
  setLoggedIn,
  computeStats,
  saveProfileForEmail,
  setCurrentUserEmail,
} from "./storage"

export function useProblems() {
  const { data: problems = [], isLoading: loading } = useSWR("problems", getProblems)

  const addProblem = useCallback((problem: Omit<Problem, "id" | "serialNumber">) => {
    const newProblem = addProblemToStorage(problem)
    mutate("problems")
    return newProblem
  }, [])

  const updateProblem = useCallback((id: string, updates: Partial<Problem>) => {
    updateProblemInStorage(id, updates)
    mutate("problems")
  }, [])

  const deleteProblem = useCallback((id: string) => {
    deleteProblemFromStorage(id)
    mutate("problems")
  }, [])

  const stats = computeStats(problems)

  return { problems, loading, addProblem, updateProblem, deleteProblem, stats }
}

export function useProfile() {
  const { data: profile, isLoading: loading } = useSWR("profile", getProfile)

  const createProfile = useCallback((data: UserProfile) => {
    setCurrentUserEmail(data.email)
    saveProfile(data)
    saveProfileForEmail(data.email, data)
    mutate("profile")
    mutate("problems")
  }, [])

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    updateProfileInStorage(updates)
    const currentProfile = getProfile()
    if (currentProfile) {
      saveProfileForEmail(currentProfile.email, { ...currentProfile, ...updates })
    }
    mutate("profile")
  }, [])

  return { profile: profile ?? null, loading, createProfile, updateProfile }
}

export function useAuth() {
  const { data: authenticated = false, isLoading: loading } = useSWR("auth", isLoggedIn)

  const login = useCallback(() => {
    setLoggedIn(true)
    mutate("auth")
  }, [])

  const logout = useCallback(() => {
    setLoggedIn(false)
    mutate("auth")
  }, [])

  return { authenticated, loading, login, logout }
}
