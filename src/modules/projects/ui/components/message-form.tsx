"use client"
import {z} from "zod"
import {zodResolver} from "@hookform/resolvers/zod"
import {useForm} from "react-hook-form"
import TextareaAutosize from "react-textarea-autosize"
import {cn} from "@/lib/utils"
import {useState} from "react"
import {Form, FormField} from "@/components/ui/form"
import {ArrowUpIcon, Loader2Icon} from "lucide-react"
import {Button} from "@/components/ui/button"
import {useTRPC} from "@/trpc/client"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
import {toast} from "sonner"
import Usage from "./usage"
import {useRouter} from "next/navigation"
import {OPENAI_API_LOCAL_STORAGE_KEY} from "@/constant"

const schema = z.object({
  value: z.string().min(1, {message: "Message is required"}).max(10000, {message: "Message is too long"}),
})

const MessageForm = ({projectId}: {projectId: string}) => {
  const trpc = useTRPC()
  const queryclient = useQueryClient()
  const router = useRouter()
  const user_openai_api_key = localStorage.getItem(OPENAI_API_LOCAL_STORAGE_KEY) || ""

  const {data: usageStatus} = useQuery(trpc.usage.status.queryOptions())

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      value: "",
    },
  })

  const createMessage = useMutation(
    trpc.messages.create.mutationOptions({
      onSuccess: () => {
        form.reset()
        queryclient.invalidateQueries(trpc.messages.list.queryOptions({projectId}))
        queryclient.invalidateQueries(trpc.usage.status.queryOptions())
      },
      onError: (error) => {
        toast.error(error.message)

        if (error?.data?.code === "TOO_MANY_REQUESTS") {
          router.push("/pricing")
        }

        if (error?.data?.code === "BAD_REQUEST") {
          toast.error("User OpenAI API key is required")
          router.push("/")
        }
      },
    })
  )

  const onSubmit = async (values: z.infer<typeof schema>) => {
    await createMessage.mutateAsync({
      projectId,
      value: values.value,
      user_openai_api_key,
    })
  }

  console.log({usageStatus})

  const [isFocused, setIsFocused] = useState(false)
  const isPending = createMessage.isPending
  const isButtonDisabled = isPending || !form.formState.isValid
  const showUsage = !!usageStatus

  return (
    <Form {...form}>
      {showUsage && <Usage points={usageStatus?.remainingPoints} msBeforeNext={usageStatus?.msBeforeNext} />}
      <form onSubmit={form.handleSubmit(onSubmit)} className='w-full'>
        <div
          className={cn(
            "relative border p-4 pt-1 rounded-xl bg-sidebar dark:bg-sidebar transition-all",
            isFocused && "shadow-xs",
            showUsage && "rounded-t-none"
          )}
        >
          <FormField
            control={form.control}
            name='value'
            render={({field}) => (
              <TextareaAutosize
                {...field}
                disabled={isPending}
                minRows={2}
                maxRows={8}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder='What would you like to build?'
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault()
                    form.handleSubmit(onSubmit)(e)
                  }
                }}
                className='w-full resize-none border-none outline-none rounded-md bg-transparent px-3 pt-4 pb-2 text-base text-primary placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:ring-offset-primary focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-50'
              />
            )}
          />
          <div className='flex items-center justify-between gap-2'>
            <div className='text-[10px] text-muted-foreground font-mono'>
              <kbd className='ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground'>
                <span>&#8984;</span>Enter
              </kbd>
              &nbsp;to submit
            </div>
            <Button
              type='submit'
              className={cn("size-8 rounded-full", isButtonDisabled && "bg-muted-foreground cursor-not-allowed")}
              disabled={isButtonDisabled}
            >
              {isPending ? <Loader2Icon className='animate-spin size-4' /> : <ArrowUpIcon />}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  )
}

export default MessageForm
