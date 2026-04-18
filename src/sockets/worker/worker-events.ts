import { Server, Socket } from "socket.io"
import { handleWorkerJoin } from "./worker.handlers.js"

export const registerWorkerEvents = (io: Server, socket: Socket) => {
   socket.on("worker-join", (data) => {
      handleWorkerJoin(io, socket, data)
   })
}