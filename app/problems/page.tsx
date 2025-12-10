"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { ProblemForm } from "@/components/problem-form"
import { ProblemTable } from "@/components/problem-table"
import { useAuth, useProblems } from "@/lib/hooks"
import type { Problem } from "@/lib/storage"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default function ProblemsPage() {
  const router = useRouter()
  const { authenticated, loading: authLoading, logout } = useAuth()
  const { problems, loading: problemsLoading, addProblem, updateProblem, deleteProblem } = useProblems()
  const [formOpen, setFormOpen] = useState(false)
  const [editingProblem, setEditingProblem] = useState<Problem | null>(null)

  useEffect(() => {
    if (!authLoading && !authenticated) {
      router.push("/")
    }
  }, [authenticated, authLoading, router])

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  const handleSave = (problemData: Omit<Problem, "id" | "serialNumber">) => {
    if (editingProblem) {
      updateProblem(editingProblem.id, problemData)
    } else {
      addProblem(problemData)
    }
    setEditingProblem(null)
  }

  const handleEdit = (problem: Problem) => {
    setEditingProblem(problem)
    setFormOpen(true)
  }

  const handleCloseForm = () => {
    setFormOpen(false)
    setEditingProblem(null)
  }

  if (authLoading || problemsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!authenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation onLogout={handleLogout} />

      <main className="md:ml-64 pt-20 md:pt-8 px-4 md:px-8 pb-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-cream">Brain Burnt Stuffs</h1>
              <p className="text-muted-foreground">
                {problems.length} problem{problems.length !== 1 ? "s" : ""} logged
              </p>
            </div>
            <Button
              onClick={() => setFormOpen(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Problem</span>
            </Button>
          </div>

          {/* Problem Table */}
          <ProblemTable problems={problems} onEdit={handleEdit} onDelete={deleteProblem} />

          {/* Floating Add Button (Mobile) */}
          <Button
            onClick={() => setFormOpen(true)}
            className="md:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg"
            size="icon"
          >
            <Plus className="w-6 h-6" />
          </Button>

          {/* Problem Form Modal */}
          <ProblemForm
            open={formOpen}
            onClose={handleCloseForm}
            onSave={handleSave}
            editingProblem={editingProblem}
            existingProblems={problems}
          />
        </div>
      </main>
    </div>
  )
}
