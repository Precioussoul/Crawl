"use client"

import {useParams} from "next/navigation"

const ProjectDetailPage = async ({params}: {params: {projectid: string}}) => {
  const {projectid} = params
  return (
    <div>
      <h1>Project Detail</h1>
      <p>{projectid}</p>
    </div>
  )
}

export default ProjectDetailPage
