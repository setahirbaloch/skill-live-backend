import { Server, Socket } from "socket.io"
import { registerWorkerEvents } from "./worker/worker-events.js"
import { registerClientEvents } from "./client/client.events.js"
import { workers } from "../data/workers.js"

export const registerConnection = (io: Server) => {
   io.on("connection", (socket: Socket) => {
      console.log("Connected:", socket.id)

      // register feature modules
      registerWorkerEvents(io, socket)
      registerClientEvents(io, socket)

      // Send workers list to the newly connected client
      socket.emit("workers", workers)

      socket.on("disconnect", () => {
         console.log("Disconnected:", socket.id)
      })
   })
}