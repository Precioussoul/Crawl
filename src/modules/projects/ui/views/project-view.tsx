"use client"
import React, {Suspense, useState} from "react"
import Link from "next/link"
import {ResizablePanel, ResizableHandle, ResizablePanelGroup} from "@/components/ui/resizable"
import MessagesContainer from "../components/messages-container"
import {Fragment} from "@/generated/prisma"
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs"
import ProjectHeader from "../components/project-header"
import FragmentWeb from "../components/fragment-web"
import {CodeIcon, CrownIcon, EyeIcon} from "lucide-react"
import {Button} from "@/components/ui/button"
import CodeView from "@/components/code-view"
import FileExplorer from "@/components/file-explorer"
import UserControl from "@/components/user-control"
import {useAuth} from "@clerk/nextjs"
import {ErrorBoundary} from "react-error-boundary"

const ProjectView = ({projectId}: {projectId: string}) => {
  const [activeFragment, setActiveFragment] = useState<Fragment | null>(null)
  const [tabstate, setTabState] = useState<"preview" | "code">("preview")

  const {has} = useAuth()
  const hasPremiumAccess = has?.({plan: "pro"})

  return (
    <div className='h-screen'>
      <ResizablePanelGroup direction='horizontal'>
        <ResizablePanel defaultSize={35} minSize={20} className='flex flex-col min-h-0'>
          <ErrorBoundary fallback={<div>Project header error</div>}>
            <Suspense fallback={<div>Loading...</div>}>
              <ProjectHeader projectId={projectId} />
            </Suspense>
          </ErrorBoundary>
          <ErrorBoundary fallback={<div>Messages container error</div>}>
            <Suspense fallback={<div>Loading...</div>}>
              <MessagesContainer projectId={projectId} activeFragment={activeFragment} setActiveFragment={setActiveFragment} />
            </Suspense>
          </ErrorBoundary>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={65} minSize={50}>
          <Tabs className='h-full gap-y-0' defaultValue='preview' value={tabstate} onValueChange={(value) => setTabState(value as "preview" | "code")}>
            <div className='w-full flex items-center p-2 border-b gap-x-2'>
              <TabsList>
                <TabsTrigger value='preview' className='rounded-md'>
                  <EyeIcon />
                  <span>Demo</span>
                </TabsTrigger>
                <TabsTrigger value='code' className='rounded-md'>
                  <CodeIcon />
                  <span>Code</span>
                </TabsTrigger>
              </TabsList>
              <div className='ml-auto flex items-center gap-x-2'>
                {!hasPremiumAccess && (
                  <Button asChild variant='tertiary' size='sm'>
                    <Link href={"/pricing"}>
                      <CrownIcon className='mr-2' />
                      <span>Upgrade</span>
                    </Link>
                  </Button>
                )}
                <UserControl />
              </div>
            </div>
            <TabsContent value='preview'>{activeFragment && <FragmentWeb data={activeFragment} />}</TabsContent>
            <TabsContent value='code'>{activeFragment?.files && <FileExplorer files={activeFragment.files as {[path: string]: string}} />}</TabsContent>
          </Tabs>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}

export default ProjectView
