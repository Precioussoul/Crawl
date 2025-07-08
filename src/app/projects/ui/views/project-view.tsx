"use client"
import React, {Suspense, useState} from "react"
import {ResizablePanel, ResizableHandle, ResizablePanelGroup} from "@/components/ui/resizable"
import MessagesContainer from "./components/messages-container"
import {Fragment} from "@/generated/prisma"
import ProjectHeader from "./components/project-header"
import FragmentWeb from "./components/fragment-web"

const ProjectView = ({projectId}: {projectId: string}) => {
  const [activeFragment, setActiveFragment] = useState<Fragment | null>(null)

  return (
    <div className='h-screen'>
      <ResizablePanelGroup direction='horizontal'>
        <ResizablePanel defaultSize={35} minSize={20} className='flex flex-col min-h-0'>
          <Suspense fallback={<div>Loading...</div>}>
            <ProjectHeader projectId={projectId} />
          </Suspense>
          <Suspense fallback={<div>Loading...</div>}>
            <MessagesContainer projectId={projectId} activeFragment={activeFragment} setActiveFragment={setActiveFragment} />
          </Suspense>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={65} minSize={50}>
          {activeFragment && <FragmentWeb data={activeFragment} />}
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}

export default ProjectView
