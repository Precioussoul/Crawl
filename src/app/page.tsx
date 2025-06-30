"use client"

import React from "react"
import {useTRPC} from "@/trpc/client"
import {useMutation} from "@tanstack/react-query"
import {Button} from "@/components/ui/button"
import {toast} from "sonner"

const HomePage = () => {
  const trpc = useTRPC()
  const invoke = useMutation(
    trpc.invoke.mutationOptions({
      onSuccess: () => {
        toast.success("Background job invoked successfully")
      },
    })
  )
  return (
    <div className='flex items-center justify-center h-screen'>
      <Button disabled={invoke.isPending} onClick={() => invoke.mutate({name: "Sofiyullah"})}>
        Invoke Background Job
      </Button>
    </div>
  )
}

export default HomePage
