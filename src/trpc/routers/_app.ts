import {z} from "zod"
import {createTRPCRouter, createCallerFactory, baseProcedure} from "../init"
import {inngest} from "@/inngest/client"

export const appRouter = createTRPCRouter({
  invoke: baseProcedure.input(z.object({value: z.string()})).mutation(async ({input}) => {
    await inngest.send({name: "test/hello.world", data: {value: input.value}})
    return {message: "Background job invoked successfully"}
  }),

  hello: baseProcedure.input(z.object({value: z.string()})).query(({input}) => {
    return {
      greeting: `Hello ${input.value}`,
    }
  }),
})

export type AppRouter = typeof appRouter
