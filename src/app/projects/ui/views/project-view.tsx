"use client"
import React, {Suspense} from "react"
import {ResizablePanel, ResizableHandle, ResizablePanelGroup} from "@/components/ui/resizable"
import MessagesContainer from "./components/messages-container"

const ProjectView = ({projectId}: {projectId: string}) => {
  return (
    <div className='h-screen'>
      <ResizablePanelGroup direction='horizontal'>
        <ResizablePanel defaultSize={35} minSize={20} className='flex flex-col min-h-0'>
          <Suspense fallback={<div>Loading...</div>}>
            <MessagesContainer projectId={projectId} />
          </Suspense>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={65} minSize={50}>
          TODO: Preview
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}

export default ProjectView
