import React from "react"
import {Fragment} from "@/generated/prisma"
import {Button} from "@/components/ui/button"
import {ExternalLinkIcon, RefreshCcwIcon} from "lucide-react"
import {useState} from "react"
import {toast} from "sonner"

const FragmentWeb = ({data}: {data: Fragment}) => {
  const [copied, setCopied] = useState(false)
  const [fragmentKey, setFragmentKey] = useState(0)

  const copyToClipboard = () => {
    navigator.clipboard.writeText(data.sandboxUrl!)
    setCopied(true)
    toast.success("Copied to clipboard")
    setTimeout(() => setCopied(false), 2000)
  }

  const handleRefresh = () => {
    setFragmentKey((prev) => prev + 1)
  }

  return (
    <div className='flex flex-col w-full h-full'>
      <div className='p-2 border-b bg-sidebar flex items-center gap-x-2'>
        <Button variant='outline' size='sm' onClick={handleRefresh}>
          <RefreshCcwIcon />
        </Button>
        <Button
          disabled={!data.sandboxUrl || copied}
          variant='outline'
          size='sm'
          onClick={copyToClipboard}
          className='flex-1 justify-start text-start font-normal'
        >
          <span className='truncate'>{data.sandboxUrl}</span>
        </Button>
        <Button
          variant='outline'
          size='sm'
          onClick={() => {
            if (!data.sandboxUrl) return
            window.open(data.sandboxUrl, "_blank")
          }}
        >
          <ExternalLinkIcon />
        </Button>
      </div>
      <iframe key={fragmentKey} className='h-full w-full' sandbox='allow-scripts allow-same-origin allow-forms' loading='lazy' src={data.sandboxUrl} />
    </div>
  )
}

export default FragmentWeb
