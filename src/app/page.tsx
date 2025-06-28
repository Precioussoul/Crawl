import {Button} from "@/components/ui/button"
import React from "react"
import {prisma} from "@/lib/db"

const HomePage = async () => {
  const users = await prisma.user.findMany()
  console.log(users)
  return (
    <div className='font-bold text-3xl text-center mt-10'>
      <div className=''>{JSON.stringify(users, null, 2)}</div>
      <Button variant={"default"}>Click Me</Button>
    </div>
  )
}

export default HomePage
