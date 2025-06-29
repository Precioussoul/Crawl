"use client"

import {Button} from "@/components/ui/button"
import React from "react"
import {useTRPC} from "@/trpc/client"
import {useQuery} from "@tanstack/react-query"

const HomePage = () => {
  const trpc = useTRPC()
  const {data} = useQuery(trpc.hello.queryOptions({name: "Sofiyullah"}))

  return (
    <div className='font-bold text-3xl text-center mt-10'>
      <h1 className=''>{JSON.stringify(data)}</h1>
      <Button variant={"default"}>Click Me</Button>
    </div>
  )
}

export default HomePage
