import React, {Fragment, useCallback, useMemo, useState} from "react"
import {CopyCheckIcon, CopyIcon} from "lucide-react"
import {ResizablePanelGroup, ResizablePanel, ResizableHandle} from "@/components/ui/resizable"
import {Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis} from "@/components/ui/breadcrumb"
import {Button} from "./ui/button"
import CodeView from "./code-view"
import TreeView from "./tree-view"
import {convertFilesToTreeItems} from "@/lib/utils"
import {toast} from "sonner"

type FileCollection = {
  [path: string]: string
}

function getLanguageFromExtension(filename: string): string {
  const extension = filename.split(".").pop()?.toLowerCase()
  return extension || "text"
}

interface FileBreadCrumbsProps {
  filepath: string
}

const FileBreadCrumbs = ({filepath}: FileBreadCrumbsProps) => {
  const pathSegments = filepath.split("/")
  const maxBreadCrumbItems = 3

  const renderBreadCrumbs = () => {
    if (pathSegments.length <= maxBreadCrumbItems) {
      return pathSegments.map((segment, index) => {
        const isLastSegment = index === pathSegments.length - 1
        return (
          <Fragment key={index}>
            <BreadcrumbItem>
              {isLastSegment ? (
                <BreadcrumbPage className='font-medium'>{segment}</BreadcrumbPage>
              ) : (
                <span className='text-muted-foreground'>{segment}</span>
              )}
            </BreadcrumbItem>
            {!isLastSegment && <BreadcrumbSeparator />}
          </Fragment>
        )
      })
    } else {
      const firstSegment = pathSegments[0]
      const lastSegment = pathSegments[pathSegments.length - 1]

      return (
        <Fragment>
          <BreadcrumbItem>
            <span className='text-muted-foreground'>{firstSegment}</span>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbEllipsis />
          <BreadcrumbItem>
            <BreadcrumbPage className='font-medium'>{lastSegment}</BreadcrumbPage>
          </BreadcrumbItem>
        </Fragment>
      )
    }
  }

  return (
    <Breadcrumb>
      <BreadcrumbList>{renderBreadCrumbs()}</BreadcrumbList>
    </Breadcrumb>
  )
}

interface FileExplorerProps {
  files: FileCollection
}

const FileExplorer = ({files}: FileExplorerProps) => {
  const [selectedFile, setSelectedFile] = useState<string | null>(() => {
    const filekeys = Object.keys(files)
    return filekeys.length > 0 ? filekeys[0] : null
  })

  const [copied, setCopied] = useState(false)
  const treeData = useMemo(() => convertFilesToTreeItems(files), [files])

  const handleFileSelect = useCallback(
    (filepath: string) => {
      if (!files[filepath]) return
      setSelectedFile(filepath)
    },
    [files]
  )

  const handleCopyToClipboard = useCallback(() => {
    if (!selectedFile) return
    navigator.clipboard.writeText(files[selectedFile])
    setCopied(true)
    toast.success("Copied to clipboard")
    setTimeout(() => setCopied(false), 2000)
  }, [selectedFile, files])

  return (
    <ResizablePanelGroup direction='horizontal'>
      <ResizablePanel defaultSize={30} minSize={20} className='bg-sidebar'>
        <TreeView data={treeData} value={selectedFile} onSelect={handleFileSelect} />
      </ResizablePanel>
      <ResizableHandle className='hover:bg-primary transition-colors' />
      <ResizablePanel defaultSize={70} minSize={50}>
        {selectedFile && files[selectedFile] ? (
          <div className='h-full w-full flex flex-col'>
            <div className='border-b bg-sidebar px-4 py-2 flex justify-between items-center gap-x-2'>
              <FileBreadCrumbs filepath={selectedFile} />
              <Button variant={"outline"} size={"icon"} className='ml-auto' onClick={handleCopyToClipboard} disabled={!selectedFile}>
                {copied ? <CopyCheckIcon /> : <CopyIcon />}
              </Button>
            </div>
            <div className='flex-1 flex-col min-h-0 overflow-auto'>
              <CodeView code={files[selectedFile] || ""} lang={getLanguageFromExtension(selectedFile || "")} />
            </div>
          </div>
        ) : (
          <div className='flex h-full items-center justify-center text-muted-foreground'>Select a file to view</div>
        )}
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}

export default FileExplorer
