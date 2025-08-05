"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Loader2Icon, KeyIcon } from "lucide-react"
import { toast } from "sonner"

const apiKeySchema = z.object({
  apiKey: z.string().min(20, {
    message: "API key must be at least 20 characters long",
  }),
})

type ApiKeyFormValues = z.infer<typeof apiKeySchema>

interface ApiKeyFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: (apiKey: string) => void
}

const ApiKeyForm = ({ open, onOpenChange, onSuccess }: ApiKeyFormProps) => {
  const [isLoading, setIsLoading] = useState(false)
  const [isValidating, setIsValidating] = useState(false)

  const form = useForm<ApiKeyFormValues>({
    resolver: zodResolver(apiKeySchema),
    defaultValues: {
      apiKey: "",
    },
  })

  const validateApiKey = async (apiKey: string): Promise<boolean> => {
    if (!apiKey) return false
    
    try {
      const response = await fetch("https://api.openai.com/v1/models", {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      })
      return response.ok
    } catch (error) {
      console.error("API key validation error:", error)
      return false
    }
  }

  const onSubmit = async (data: ApiKeyFormValues) => {
    try {
      setIsValidating(true)
      const isValid = await validateApiKey(data.apiKey)
      
      if (!isValid) {
        toast.error("Invalid API key. Please check and try again.")
        return
      }

      // Store the API key securely (you might want to use a more secure method in production)
      localStorage.setItem("openai-api-key", data.apiKey)
      
      toast.success("API key validated and saved successfully!")
      onSuccess?.(data.apiKey)
      onOpenChange(false)
    } catch (error) {
      console.error("Error validating API key:", error)
      toast.error("Failed to validate API key. Please try again.")
    } finally {
      setIsValidating(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyIcon className="h-5 w-5" />
              Add OpenAI API Key
            </DialogTitle>
            <DialogDescription>
              Your API key is stored locally and only used to authenticate with OpenAI's API.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="apiKey">OpenAI API Key</Label>
              <Input
                id="apiKey"
                type="password"
                placeholder="sk-..."
                autoComplete="off"
                disabled={isLoading || isValidating}
                {...form.register("apiKey")}
              />
              {form.formState.errors.apiKey && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.apiKey.message}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                You can find your API key in your OpenAI account settings.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading || isValidating}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || isValidating}>
              {isValidating ? (
                <>
                  <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                  Validating...
                </>
              ) : (
                "Save API Key"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default ApiKeyForm