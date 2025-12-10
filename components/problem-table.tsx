"use client"

import { useState } from "react"
import type { Problem } from "@/lib/storage"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Pencil, Trash2, Search, ChevronDown, ChevronUp } from "lucide-react"
import { cn } from "@/lib/utils"

interface ProblemTableProps {
  problems: Problem[]
  onEdit: (problem: Problem) => void
  onDelete: (id: string) => void
}

export function ProblemTable({ problems, onEdit, onDelete }: ProblemTableProps) {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [levelFilter, setLevelFilter] = useState<string>("all")
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set())

  const filteredProblems = problems.filter((problem) => {
    const matchesSearch =
      problem.name.toLowerCase().includes(search.toLowerCase()) ||
      problem.problemNumber.toLowerCase().includes(search.toLowerCase()) ||
      problem.topics.some((t) => t.toLowerCase().includes(search.toLowerCase()))

    const matchesStatus = statusFilter === "all" || problem.status === statusFilter
    const matchesLevel = levelFilter === "all" || problem.level === levelFilter

    return matchesSearch && matchesStatus && matchesLevel
  })

  const toggleNotes = (id: string) => {
    setExpandedNotes((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const getLevelColor = (level: Problem["level"]) => {
    switch (level) {
      case "Easy":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "Medium":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "Hard":
        return "bg-red-500/20 text-red-400 border-red-500/30"
    }
  }

  const getStatusColor = (status: Problem["status"]) => {
    switch (status) {
      case "Completed":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30"
      case "In progress":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30"
      case "Completed with help":
        return "bg-pink-500/20 text-pink-400 border-pink-500/30"
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const day = date.getDate().toString().padStart(2, "0")
    const month = (date.getMonth() + 1).toString().padStart(2, "0")
    const year = date.getFullYear()
    return `${day}/${month}/${year}`
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search problems..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-input border-border text-foreground"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40 bg-input border-border text-foreground">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
            <SelectItem value="In progress">In Progress</SelectItem>
            <SelectItem value="Completed with help">With Help</SelectItem>
          </SelectContent>
        </Select>
        <Select value={levelFilter} onValueChange={setLevelFilter}>
          <SelectTrigger className="w-full sm:w-40 bg-input border-border text-foreground">
            <SelectValue placeholder="Difficulty" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            <SelectItem value="all">All Levels</SelectItem>
            <SelectItem value="Easy">Easy</SelectItem>
            <SelectItem value="Medium">Medium</SelectItem>
            <SelectItem value="Hard">Hard</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="hidden lg:block rounded-lg border border-border overflow-hidden">
        <table className="w-full">
          <thead className="bg-secondary/50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-cream-muted">Problem</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-cream-muted">Topics</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-cream-muted">Status</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-cream-muted">Level</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-cream-muted">Date</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-cream-muted">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredProblems.map((problem) => (
              <tr key={problem.id} className="hover:bg-secondary/30 transition-colors">
                <td className="px-4 py-3">
                  <div>
                    <p className="font-medium text-cream">{problem.name}</p>
                    <p className="text-xs text-muted-foreground">{problem.problemNumber}</p>
                    {problem.notes && (
                      <button
                        onClick={() => toggleNotes(problem.id)}
                        className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 mt-1"
                      >
                        {expandedNotes.has(problem.id) ? (
                          <>
                            <ChevronUp className="w-3 h-3" /> Hide notes
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3 h-3" /> Show notes
                          </>
                        )}
                      </button>
                    )}
                    {expandedNotes.has(problem.id) && problem.notes && (
                      <p className="text-xs text-muted-foreground mt-2 p-2 bg-secondary/50 rounded">{problem.notes}</p>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {problem.topics.slice(0, 2).map((topic) => (
                      <Badge
                        key={topic}
                        variant="outline"
                        className="text-xs bg-secondary/50 border-border text-muted-foreground"
                      >
                        {topic}
                      </Badge>
                    ))}
                    {problem.topics.length > 2 && (
                      <Badge variant="outline" className="text-xs bg-secondary/50 border-border text-muted-foreground">
                        +{problem.topics.length - 2}
                      </Badge>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge className={cn("text-xs", getStatusColor(problem.status))}>{problem.status}</Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge className={cn("text-xs", getLevelColor(problem.level))}>{problem.level}</Badge>
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground">{formatDate(problem.date)}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(problem)}
                      className="text-muted-foreground hover:text-cream hover:bg-secondary"
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteId(problem.id)}
                      className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="lg:hidden space-y-3">
        {filteredProblems.map((problem) => (
          <div key={problem.id} className="p-4 rounded-lg border border-border bg-card space-y-3">
            <div className="flex justify-between items-start gap-2">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-cream truncate">{problem.name}</p>
                <p className="text-xs text-muted-foreground">{problem.problemNumber}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onEdit(problem)}
                  className="h-9 w-9 text-muted-foreground hover:text-cream hover:bg-secondary"
                >
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setDeleteId(problem.id)}
                  className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge className={cn("text-xs", getLevelColor(problem.level))}>{problem.level}</Badge>
              <Badge className={cn("text-xs", getStatusColor(problem.status))}>{problem.status}</Badge>
            </div>
            <div className="flex flex-wrap gap-1">
              {problem.topics.map((topic) => (
                <Badge
                  key={topic}
                  variant="outline"
                  className="text-xs bg-secondary/50 border-border text-muted-foreground"
                >
                  {topic}
                </Badge>
              ))}
            </div>
            <div className="flex justify-between items-center">
              <p className="text-xs text-muted-foreground">{formatDate(problem.date)}</p>
              {problem.notes && (
                <button
                  onClick={() => toggleNotes(problem.id)}
                  className="text-xs text-primary hover:text-primary/80 flex items-center gap-1"
                >
                  {expandedNotes.has(problem.id) ? (
                    <>
                      <ChevronUp className="w-3 h-3" /> Hide notes
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3 h-3" /> Show notes
                    </>
                  )}
                </button>
              )}
            </div>
            {expandedNotes.has(problem.id) && problem.notes && (
              <p className="text-xs text-muted-foreground p-2 bg-secondary/50 rounded">{problem.notes}</p>
            )}
          </div>
        ))}
      </div>

      {filteredProblems.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          {problems.length === 0 ? (
            <p>No problems yet. Add your first problem to get started!</p>
          ) : (
            <p>No problems match your filters.</p>
          )}
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-cream">Delete Problem</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete this problem? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border text-foreground hover:bg-secondary">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) {
                  onDelete(deleteId)
                  setDeleteId(null)
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
