"use client"
import React from "react"
import {useTRPC} from "@/trpc/client"
import {useQuery} from "@tanstack/react-query"
import {Button} from "@/components/ui/button"
import Link from "next/link"
import Image from "next/image"
import {formatDistanceToNow} from "date-fns"
import {useUser} from "@clerk/nextjs"

const ProjectList = () => {
  const trpc = useTRPC()
  const {user} = useUser()

  const {data: projects} = useQuery(trpc.projects.list.queryOptions())

  if (!user) {
    return null
  }

  return (
    <div className='w-full p-4 flex flex-col gap-y-4 sm:gap-y-4'>
      <div className='flex flex-col gap-6'>
        {projects?.length === 0 && (
          <div className='text-center'>
            <p className='text-sm text-muted-foreground'>No projects found</p>
          </div>
        )}
        {projects?.map((project) => (
          <Button key={project.id} variant='outline' className='font-normal h-auto justify-start w-full text-start p-4' asChild>
            <Link href={`/projects/${project.id}`}>
              <div className='flex items-center gap-x-4'>
                <Image src={"/logo.svg"} alt='Vibe' width={32} height={32} className='object-contain' />
                <div className='flex flex-col'>
                  <h3 className='font-medium truncate'>{project.name}</h3>
                  <p className='text-sm text-muted-foreground'>{formatDistanceToNow(project.updatedAt, {addSuffix: true})}</p>
                </div>
              </div>
            </Link>
          </Button>
        ))}
      </div>
    </div>
  )
}

export default ProjectList
