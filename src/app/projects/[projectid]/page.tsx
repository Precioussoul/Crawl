import {getQueryClient, trpc} from "@/trpc/server"
import {dehydrate, HydrationBoundary} from "@tanstack/react-query"
import ProjectView from "../../../modules/projects/ui/views/project-view"
import {Suspense} from "react"
import {ErrorBoundary} from "react-error-boundary"

const ProjectDetailPage = async ({params}: {params: Promise<{projectid: string}>}) => {
  const {projectid} = await params

  const queryClient = getQueryClient()
  void queryClient.prefetchQuery(trpc.messages.list.queryOptions({projectId: projectid}))
  void queryClient.prefetchQuery(trpc.projects.getOne.queryOptions({id: projectid}))

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ErrorBoundary fallback={<div>Something went wrong</div>}>
        <Suspense fallback={<div>Loading...</div>}>
          <ProjectView projectId={projectid} />
        </Suspense>
      </ErrorBoundary>
    </HydrationBoundary>
  )
}

export default ProjectDetailPage
