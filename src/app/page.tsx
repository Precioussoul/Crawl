import Client from "@/components/Client"
import {Button} from "@/components/ui/button"
import {getQueryClient, trpc} from "@/trpc/server"
import {dehydrate, HydrationBoundary} from "@tanstack/react-query"
import React, {Suspense} from "react"

const HomePage = async () => {
  const queryClient = getQueryClient()
  void queryClient.prefetchQuery(
    trpc.hello.queryOptions({
      name: "Sofiyullah",
    })
  )

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className='font-bold text-3xl text-center mt-10'>
        <Suspense fallback={<div>Loading...</div>}>
          <Client />
        </Suspense>
        <Button variant={"default"}>Click Me</Button>
      </div>
    </HydrationBoundary>
  )
}

export default HomePage
