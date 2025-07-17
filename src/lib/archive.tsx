// import React, {useState} from "react"
// import {useTRPC} from "@/trpc/client"
// import {useMutation, useQuery} from "@tanstack/react-query"
// import {Button} from "@/components/ui/button"
// import {toast} from "sonner"
// import {Input} from "@/components/ui/input"
// import Link from "next/link"

// const archive = () => {
//   const [value, setValue] = useState("")

//   const trpc = useTRPC()
//   const {data} = useQuery(trpc.projects.list.queryOptions())
//   const createProject = useMutation(
//     trpc.projects.create.mutationOptions({
//       onSuccess: () => {
//         toast.success("Project created successfully")
//         setValue("")
//       },
//     })
//   )
//   return (
//     <div className='flex flex-col gap-5 max-w-2xl mx-auto items-center justify-center h-screen'>
//       <Input value={value} onChange={(e) => setValue(e.target.value)} />
//       <Button disabled={createProject.isPending} onClick={() => createProject.mutate({value: value})}>
//         Create Project
//       </Button>
//       <div className='flex flex-col gap-2'>
//         {data?.map((project) => (
//           <div key={project.id} className='flex gap-2'>
//             <Link href={`/projects/${project.id}`}>
//               <div className='flex-1'>{project.name}</div>
//             </Link>
//           </div>
//         ))}
//       </div>
//     </div>
//   )
// }

// export default archive
