import { Server } from "socket.io"
import type { Server as HttpServer } from "http"
import { workers } from "../data/workers.js"

interface JobRequestMeta {
   clientSocketId: string
   workerId: string
}

const normalizeWorkerId = (workerId: string) =>
   workerId?.toString().replace(/^worker-/, "") || ""

const workerRoom = (workerId: string) => `worker-${normalizeWorkerId(workerId)}`

const createRequestId = () =>
   `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

export const initSockets = (server: HttpServer) => {
   const io = new Server(server, {
      cors: {
         origin: "*",
      },
   })

   const jobRequests = new Map<string, JobRequestMeta>()

   const broadcastWorkerList = () => {
      io.emit("workers", workers)
   }

   io.on("connection", (socket) => {
      console.log("Client connected:", socket.id)

      socket.emit("workers", workers)

      socket.on("get-workers", () => {
         socket.emit("workers", workers)
      })

      socket.on("worker-join", ({ workerId }) => {
         const normalizedId = normalizeWorkerId(workerId)
         const room = workerRoom(normalizedId)
         const worker = workers.find((item) => item.id === normalizedId)

         if (!worker) {
            console.warn(`Worker join failed, invalid id: ${workerId}`)
            socket.emit("worker-join-error", {
               message: `Worker ${workerId} not found`,
            })
            return
         }

         socket.data.workerId = normalizedId
         socket.join(room)
         worker.isLive = true

         console.log(`Worker joined: ${room}`)
         socket.emit("joined", { worker, room, workerId: normalizedId })
         broadcastWorkerList()
      })

      socket.on("send-job-request", ({ workerId, jobDetails, requestId }) => {
         const normalizedId = normalizeWorkerId(workerId)
         const room = workerRoom(normalizedId)
         const requestKey = requestId || createRequestId()

         jobRequests.set(requestKey, {
            clientSocketId: socket.id,
            workerId: normalizedId,
         })

         console.log("Job request saved:", requestKey, "room:", room)

         io.to(room).emit("new-job-request", {
            requestId: requestKey,
            workerId: normalizedId,
            jobDetails,
         })

         socket.emit("job-request-sent", {
            requestId: requestKey,
            workerId: normalizedId,
         })
      })

      socket.on("accept-job-request", ({ requestId, accepted, message }) => {
         const meta = jobRequests.get(requestId)
         if (!meta) {
            console.warn("Job acceptance failed, unknown requestId:", requestId)
            return
         }

         io.to(meta.clientSocketId).emit("job-accepted", {
            requestId,
            workerId: meta.workerId,
            accepted: accepted === true,
            message: message || "Worker accepted the job request",
         })

         jobRequests.delete(requestId)
      })

      socket.on("disconnect", () => {
         const workerId = socket.data.workerId as string | undefined
         if (workerId) {
            const worker = workers.find((item) => item.id === workerId)
            if (worker) {
               worker.isLive = false
            }
            broadcastWorkerList()
         }

         console.log("Disconnected:", socket.id)
      })
   })

   return io
}