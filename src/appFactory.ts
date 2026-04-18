import express, {
   type Application,
   type Request,
   type Response,
} from "express"

import http from "http"
import type { AppBootstrap } from "./types/app.types.js"
import asyncHandler from "express-async-handler"
import { initSockets } from "./sockets/index.js"
import { workers } from "./data/workers.js"

const createApp = (): AppBootstrap => {
   /*───────────────Express App───────────────*/
   const app: Application = express()

   /*───────────────HTTP Server───────────────*/
   const server = http.createServer(app)

   /*───────────────Sockets Layer───────────────*/
   const io = initSockets(server)

   /*───────────────Worker activation route───────────────*/
   app.get(
      "/worker/:workerId",
      asyncHandler(async (req: Request, res: Response) => {
         const workerId = req.params.workerId?.toString()
         const normalizedId = workerId?.replace(/^worker-/, "") || ""
         const worker = workers.find((item) => item.id === normalizedId)

         if (!worker) {
            res.status(404).json({
               success: false,
               message: `Worker ${workerId} not found`,
            })
            return
         }

         worker.isLive = true
         io.emit("workers", workers)

         res.status(200).json({
            success: true,
            worker,
         })
      })
   )

   /*───────────────Health Route───────────────*/
   app.get(
      "/health",
      asyncHandler(async (_req: Request, res: Response) => {
         res.status(200).json({
            success: true,
            message: "Realtime server is running",
            uptime: process.uptime(),
         })
      })
   )

   /*───────────────Startup Control───────────────*/
   let isStarted = false
   let isShuttingDown = false

   async function start(port?: number): Promise<void> {
      if (isStarted) return
      isStarted = true

      server.listen(port, () => {
         console.log("🚀 Realtime server started", {
            port,
            health: `http://localhost:${port}/health`,
         })
      })

      /*───────────────Graceful Shutdown───────────────*/
      const shutdown = () => {
         if (isShuttingDown) return
         isShuttingDown = true

         console.log("Shutting down server...")

         server.close(() => {
            console.log("Server closed")
            process.exit(0)
         })
      }

      process.on("SIGINT", shutdown)
      process.on("SIGTERM", shutdown)
   }

   return { app, start }
}

export { createApp }