import {AppSidebar} from "@/components/app-sidebar"
import {SidebarInset, SidebarProvider} from "@/components/ui/sidebar"
import ProjectForm from "@/modules/home/ui/components/project-form"
import Image from "next/image"

export default function Page() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className='bg-transparent'>
        <div className='flex flex-col max-w-5xl mx-auto w-full'>
          <section className='space-y-6 py-[16vh] 2xl:py-48'>
            <div className='flex flex-col items-center'>
              <Image src='/logo.svg' alt='Crawl' width={50} height={50} className='hidden md:block' />
            </div>
            <h1 className='text-2xl md:text-5xl font-bold text-center'>Build something with Crawl</h1>
            <p className='text-lg md:text-xl text-center text-muted-foreground'>Create apps and websites by chatting with AI</p>
            <div className='max-w-3xl mx-auto w-full'>
              <ProjectForm />
            </div>
          </section>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
