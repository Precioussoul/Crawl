"use client"
import {z} from "zod"
import {zodResolver} from "@hookform/resolvers/zod"
import {useForm} from "react-hook-form"
import TextareaAutosize from "react-textarea-autosize"
import {cn} from "@/lib/utils"
import {useEffect, useRef, useState} from "react"
import {Form, FormField} from "@/components/ui/form"
import {ArrowUpIcon, Loader2Icon} from "lucide-react"
import {Button} from "@/components/ui/button"
import {useTRPC} from "@/trpc/client"
import {useMutation, useQueryClient} from "@tanstack/react-query"
import {toast} from "sonner"
import {useRouter} from "next/navigation"
import {PROJECT_TEMPLATES} from "../../constants"
import {useClerk} from "@clerk/nextjs"
import {useCurrentTheme} from "@/hooks/use-current-theme"
import {dark} from "@clerk/themes"
import ApiKeyForm from "./apikey-form"
import {OPENAI_API_LOCAL_STORAGE_KEY} from "@/constant"

const schema = z.object({
  value: z.string().min(1, {message: "Message is required"}).max(10000, {message: "Message is too long"}),
})

const ProjectForm = () => {
  const trpc = useTRPC()
  const queryclient = useQueryClient()
  const router = useRouter()
  const clerk = useClerk()
  const currentTheme = useCurrentTheme()
  const [apiKey, setApiKey] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem(OPENAI_API_LOCAL_STORAGE_KEY) || ""
    }
    return ""
  })
  const [isOpen, setIsOpen] = useState(false)

  console.log({apiKey})

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      value: "",
    },
  })
  const createProject = useMutation(
    trpc.projects.create.mutationOptions({
      onSuccess: (data) => {
        form.reset()
        queryclient.invalidateQueries(trpc.projects.list.queryOptions())
        router.push(`/projects/${data.id}`)
      },
      onError: (error) => {
        toast.error(error.message)

        if (error.data?.code === "UNAUTHORIZED") {
          clerk.openSignIn({
            appearance: {
              baseTheme: currentTheme === "dark" ? dark : undefined,
              elements: {
                cardBox: "border! shadow-none! rounded-lg!",
              },
            },
          })
        }

        if (error.data?.code === "BAD_REQUEST") {
          setIsOpen(true)
        }
      },
    })
  )

  const onSubmit = async (values: z.infer<typeof schema>) => {
    await createProject.mutateAsync({
      value: values.value,
      user_openai_api_key: apiKey,
    })
  }

  const onSelect = (content: string) => {
    form.setValue("value", content, {
      shouldValidate: true,
      shouldTouch: true,
      shouldDirty: true,
    })
    setIsFocused(true)
  }

  const [isFocused, setIsFocused] = useState(false)
  const [isValidating, setIsValidating] = useState(false)
  const isPending = createProject.isPending
  const isButtonDisabled = isPending || !form.formState.isValid || isValidating

  useEffect(() => {
    if (clerk.user?.id) {
      if (form.getFieldState("value").isDirty && !apiKey) {
        toast.error("User OpenAI API key is required")
        setIsOpen(true)
      }
    }
  }, [form.getFieldState("value").isDirty, apiKey])

  const openApiKeyForm = () => {
    setIsOpen(true)
  }

  const closeApiKeyForm = () => {
    setIsOpen(false)
  }

  return (
    <>
      <Form {...form}>
        <section className={"space-y-6"}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='w-full'>
            <div className={cn("relative border p-4 pt-1 rounded-xl bg-sidebar dark:bg-sidebar transition-all", isFocused && "shadow-xs")}>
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
          <div className='flex-wrap justify-center gap-2 hidden md:flex max-w-3xl'>
            {PROJECT_TEMPLATES.map((template) => (
              <Button key={template.title} variant='outline' size='sm' className=' bg-white dark:bg-sidebar' onClick={() => onSelect(template.prompt)}>
                {template.emoji} {template.title}
              </Button>
            ))}
          </div>
        </section>
      </Form>
      <ApiKeyForm open={isOpen} onOpenChange={closeApiKeyForm} onSuccess={(apiKey) => setApiKey(apiKey)} />
    </>
  )
}

export default ProjectForm
