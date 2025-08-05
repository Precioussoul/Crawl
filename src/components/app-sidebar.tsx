"use client"

import * as React from "react"
import {Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail, SidebarTrigger} from "@/components/ui/sidebar"
import ProjectList from "@/modules/home/ui/components/project-list"
import {SignedIn, SignedOut, SignInButton, SignUpButton} from "@clerk/nextjs"
import {Button} from "./ui/button"
import UserControl from "./user-control"
import {Separator} from "./ui/separator"

export function AppSidebar({...props}: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible='icon' {...props}>
      <SidebarHeader className='flex flex-row items-center gap-4'>
        <SidebarTrigger className='-ml-1' />
        <h2 className='text-lg font-medium group-data-[collapsible=icon]:hidden'>Recent Projects</h2>
      </SidebarHeader>
      <Separator orientation='horizontal' className='h-px' />
      <SidebarContent>
        <div className='group-data-[collapsible=icon]:hidden'>
          <ProjectList />
        </div>
      </SidebarContent>
      <SidebarFooter>
        <div className='flex gap-2 group-data-[collapsible=icon]:hidden pb-4  '>
          <SignedIn>
            <UserControl showName />
          </SignedIn>
          <SignedOut>
            <SignUpButton>
              <Button variant='outline' size='sm'>
                Sign Up
              </Button>
            </SignUpButton>
            <SignInButton>
              <Button variant='default' size='sm'>
                Sign In
              </Button>
            </SignInButton>
          </SignedOut>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
