import { Server } from "socket.io"

export const handleJobRequest = (
   io: Server,
   data: {
      workerId: string
      jobDetails: any
   }
) => {
   const room = `worker-${data.workerId}`

   io.to(room).emit("new-job-request", data.jobDetails)

   console.log("Job sent to:", room)
}