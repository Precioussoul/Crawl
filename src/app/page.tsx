"use client"

import {useState} from "react"
import {useTRPC} from "@/trpc/client"
import {useMutation} from "@tanstack/react-query"
import {Button} from "@/components/ui/button"
import {toast} from "sonner"
import {Input} from "@/components/ui/input"

const HomePage = () => {
  const [value, setValue] = useState("")

  const trpc = useTRPC()
  const invoke = useMutation(
    trpc.invoke.mutationOptions({
      onSuccess: () => {
        toast.success("Background job invoked successfully")
      },
    })
  )
  return (
    <div className='flex flex-col gap-5 max-w-2xl mx-auto items-center justify-center h-screen'>
      <Input value={value} onChange={(e) => setValue(e.target.value)} />
      <Button disabled={invoke.isPending} onClick={() => invoke.mutate({value: value})}>
        Invoke Background Job
      </Button>
    </div>
  )
}

export default HomePage
