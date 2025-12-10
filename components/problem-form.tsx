"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"
import type { Problem } from "@/lib/storage"

interface ProblemFormProps {
  open: boolean
  onClose: () => void
  onSave: (problem: Omit<Problem, "id" | "serialNumber">) => void
  editingProblem?: Problem | null
  existingProblems?: Problem[]
}

export function ProblemForm({ open, onClose, onSave, editingProblem, existingProblems = [] }: ProblemFormProps) {
  const [name, setName] = useState("")
  const [problemNumber, setProblemNumber] = useState("")
  const [topics, setTopics] = useState("")
  const [status, setStatus] = useState<Problem["status"]>("In progress")
  const [level, setLevel] = useState<Problem["level"]>("Easy")
  const [date, setDate] = useState<Date>(new Date())
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [notes, setNotes] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (editingProblem) {
      setName(editingProblem.name)
      const numOnly = editingProblem.problemNumber.replace(/^LC\s*/i, "")
      setProblemNumber(numOnly)
      setTopics(editingProblem.topics.join(", "))
      setStatus(editingProblem.status)
      setLevel(editingProblem.level)
      setDate(new Date(editingProblem.date))
      setNotes(editingProblem.notes)
    } else {
      resetForm()
    }
  }, [editingProblem, open])

  const resetForm = () => {
    setName("")
    setProblemNumber("")
    setTopics("")
    setStatus("In progress")
    setLevel("Easy")
    setDate(new Date())
    setNotes("")
    setErrors({})
  }

  const handleSubmit = () => {
    const newErrors: Record<string, string> = {}

    if (!name.trim()) newErrors.name = "Problem name is required"
    if (!problemNumber.trim()) newErrors.problemNumber = "Problem number is required"
    if (!topics.trim()) newErrors.topics = "At least one topic is required"

    const trimmedName = name.trim().toLowerCase()
    const trimmedNumber = problemNumber.trim()
    const fullProblemNumber = `LC ${trimmedNumber}`

    const isDuplicate = existingProblems.some((p) => {
      if (editingProblem && p.id === editingProblem.id) return false

      const existingName = p.name.toLowerCase()
      const existingNumber = p.problemNumber.toLowerCase()

      return existingName === trimmedName || existingNumber === fullProblemNumber.toLowerCase()
    })

    if (isDuplicate) {
      newErrors.name = "A problem with this name or number already exists"
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onSave({
      name: name.trim(),
      problemNumber: fullProblemNumber,
      topics: topics
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      status,
      level,
      date: date.toISOString(),
      notes: notes.trim(),
    })

    resetForm()
    onClose()
  }

  const handleProblemNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "")
    setProblemNumber(value)
  }

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg bg-card border-border max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-cream flex items-center justify-between">
            {editingProblem ? "Edit Problem" : "Add New Problem"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-cream-muted">
              Problem Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              placeholder="eg: Two Sum"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-input border-border text-foreground"
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="problemNumber" className="text-cream-muted">
              Problem Number <span className="text-destructive">*</span>
            </Label>
            <div className="flex">
              <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-border bg-secondary text-cream-muted text-sm font-medium">
                LC
              </span>
              <Input
                id="problemNumber"
                placeholder="eg: 1"
                value={problemNumber}
                onChange={handleProblemNumberChange}
                className="bg-input border-border text-foreground rounded-l-none"
                inputMode="numeric"
              />
            </div>
            {errors.problemNumber && <p className="text-sm text-destructive">{errors.problemNumber}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="topics" className="text-cream-muted">
              Topics / Areas <span className="text-destructive">*</span>
            </Label>
            <Input
              id="topics"
              placeholder="eg: Arrays, Two Pointers, Hash Map"
              value={topics}
              onChange={(e) => setTopics(e.target.value)}
              className="bg-input border-border text-foreground"
            />
            <p className="text-xs text-muted-foreground">Separate multiple topics with commas</p>
            {errors.topics && <p className="text-sm text-destructive">{errors.topics}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-cream-muted">Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as Problem["status"])}>
                <SelectTrigger className="bg-input border-border text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="In progress">In Progress</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Completed with help">Completed with Help</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-cream-muted">Difficulty</Label>
              <Select value={level} onValueChange={(v) => setLevel(v as Problem["level"])}>
                <SelectTrigger className="bg-input border-border text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="Easy">Easy</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-cream-muted">Date Solved</Label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal bg-input border-border text-foreground hover:bg-secondary",
                    !date && "text-muted-foreground",
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "dd/MM/yyyy") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-card border-border" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(selectedDate) => {
                    if (selectedDate) {
                      setDate(selectedDate)
                      setCalendarOpen(false)
                    }
                  }}
                  disabled={(date) => date > new Date()}
                  initialFocus
                  className="rounded-md"
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-cream-muted">
              Notes (optional)
            </Label>
            <Textarea
              id="notes"
              placeholder="Any tricky points or things to remember..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="bg-input border-border text-foreground resize-none"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 border-border text-foreground hover:bg-secondary bg-transparent"
            >
              Cancel
            </Button>
            <Button onClick={handleSubmit} className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground">
              {editingProblem ? "Save Changes" : "Add Problem"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
