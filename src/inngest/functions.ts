import {inngest} from "./client"

export const helloWorld = inngest.createFunction({id: "hello-world"}, {event: "test/hello.world"}, async ({event, step}) => {
  //   imagine a long running process
  await step.sleep("wait-a-moment", "30s")
  //   imagine a long running process
  await step.sleep("wait-a-moment", "10s")
  //   imagine a long running process
  await step.sleep("wait-a-moment", "5s")
  return {message: `Hello ${event.data.email}!`}
})
