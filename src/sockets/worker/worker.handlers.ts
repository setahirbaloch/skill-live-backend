import { Server, Socket } from "socket.io"

export const handleWorkerJoin = (
   io: Server,
   socket: Socket,
   data: { workerId: string }
) => {
   const room = `worker-${data.workerId}`

   socket.join(room)

   socket.emit("joined", { room })

   console.log(`Worker joined room: ${room}`)
}