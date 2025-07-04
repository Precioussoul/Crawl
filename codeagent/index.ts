// const codeAgent = createAgent({
//     name: "code-agent",
//     description: "An expert coding agent",
//     system: PROMPT,
//     model: openai({model: "gpt-4.1", defaultParameters: {temperature: 0.1}}),
//     tools: [
//       createTool({
//         name: "terminal",
//         description: "Use the terminal to run commands",
//         parameters: z.object({
//           command: z.string(),
//         }),
//         handler: async ({command}, {step}) => {
//           console.log({command})
//           return await step?.run("terminal", async () => {
//             const buffer = {stdout: "", stderr: ""}

//             try {
//               const sandbox = await getSandbox(sandboxId)
//               const result = await sandbox.commands.run(command, {
//                 onStdout: (data) => {
//                   buffer.stdout += data
//                 },
//                 onStderr: (data) => {
//                   buffer.stderr += data
//                 },
//               })

//               return result.stdout
//             } catch (error) {
//               console.error(`Command failed: ${error} \nstdout: ${buffer.stdout} \nstderr: ${buffer.stderr}`)
//               return `Command failed: ${error} \nstdout: ${buffer.stdout} \nstderr: ${buffer.stderr}`
//             }
//           })
//         },
//       }),
//       createTool({
//         name: "createOrUpdateFiles",
//         description: "Create or update files in the sandbox",
//         parameters: z.object({
//           files: z.array(
//             z.object({
//               path: z.string(),
//               content: z.string(),
//             })
//           ),
//         }),
//         handler: async ({files}, {step}) => {
//           const newfiles = await step?.run("createOrUpdateFiles", async () => {
//             try {
//               const updatedFiles = network.state.data.files || {}
//               const sandbox = await getSandbox(sandboxId)

//               for (const file of files) {
//                 await sandbox.files.write(file.path, file.content)
//                 updatedFiles[file.path] = file.content
//               }
//               return updatedFiles
//             } catch (error) {
//               console.error(`Failed to create or update files: ${error}`)
//               return `Failed to create or update files: ${error}`
//             }
//           })

//           if (typeof newfiles === "object") {
//             network.state.data.files = newfiles
//           }
//         },
//       }),

//       createTool({
//         name: "readFiles",
//         description: "Read files from the sandbox",
//         parameters: z.object({
//           files: z.array(z.string()),
//         }),
//         handler: async ({files}, {step}) => {
//           return await step?.run("readFiles", async () => {
//             try {
//               const sandbox = await getSandbox(sandboxId)
//               const contents = []
//               for (const file of files) {
//                 const fileContent = await sandbox.files.read(file)
//                 contents.push({path: file, content: fileContent})
//               }
//               return JSON.stringify(contents)
//             } catch (error) {
//               console.error(`Failed to read files: ${error}`)
//               return `Failed to read files: ${error}`
//             }
//           })
//         },
//       }),
//     ],
//     lifecycle: {
//       onResponse: async ({result, network}) => {
//         console.log({what_is_result: result})
//         const lastAssistantMsgText = lastAssistantTextMessageContext(result)
//         if (lastAssistantMsgText && network) {
//           if (lastAssistantMsgText.includes("<task_summary>")) {
//             network.state.data.summary = lastAssistantMsgText
//           }
//         }

//         return result
//       },
//     },
//   })

//   const network = createNetwork({
//     name: "coding-agent-network",
//     agents: [codeAgent],
//     defaultModel: openai({model: "gpt-4o", defaultParameters: {temperature: 0.1}}),
//     maxIter: 15,
//     router: async ({network}) => {
//       const summary = network.state.data.summary
//       if (summary) {
//         return
//       }
//       return codeAgent
//     },
//   })
