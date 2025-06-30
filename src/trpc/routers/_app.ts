import {z} from "zod"
import {createTRPCRouter, createCallerFactory, baseProcedure} from "../init"
import {inngest} from "@/inngest/client"

export const appRouter = createTRPCRouter({
  invoke: baseProcedure.input(z.object({name: z.string()})).mutation(async ({input}) => {
    await inngest.send({name: "test/hello.world", data: {email: input.name}})
    return {message: "Background job invoked successfully"}
  }),

  hello: baseProcedure.input(z.object({name: z.string()})).query(({input}) => {
    return {
      greeting: `Hello ${input.name}`,
    }
  }),
})

export type AppRouter = typeof appRouter
