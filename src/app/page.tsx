"use client"

import {useState} from "react"
import {useTRPC} from "@/trpc/client"
import {useMutation, useQuery} from "@tanstack/react-query"
import {Button} from "@/components/ui/button"
import {toast} from "sonner"
import {Input} from "@/components/ui/input"

const HomePage = () => {
  const [value, setValue] = useState("")

  const trpc = useTRPC()
  const {data} = useQuery(trpc.messages.list.queryOptions())
  const createMessage = useMutation(
    trpc.messages.create.mutationOptions({
      onSuccess: () => {
        toast.success("Message created successfully")
        setValue("")
      },
    })
  )
  return (
    <div className='flex flex-col gap-5 max-w-2xl mx-auto items-center justify-center h-screen'>
      <Input value={value} onChange={(e) => setValue(e.target.value)} />
      <Button disabled={createMessage.isPending} onClick={() => createMessage.mutate({value: value})}>
        Create Message
      </Button>
      <div className='flex flex-col gap-2'>
        {data?.map((message) => (
          <div key={message.id} className='flex gap-2'>
            <div className='flex-1'>{message.content}</div>
            <div className='flex-shrink-0'>{message.role}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default HomePage
