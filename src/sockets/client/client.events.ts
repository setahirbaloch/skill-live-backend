import { Server, Socket } from "socket.io"
import { handleJobRequest } from "./client.handlers.js"

export const registerClientEvents = (io: Server, socket: Socket) => {
   socket.on("send-job-request", (data) => {
      handleJobRequest(io, data)
   })
}