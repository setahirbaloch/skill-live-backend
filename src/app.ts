import { createApp } from "./appFactory.js";

/*───────────────Invoke Factory───────────────*/
const { start } = createApp()

/*───────────────Start Server───────────────*/
/* Using top-level await or wrapping in async IIFE */
;(async () => {
   try {
      await start(8000)
   } catch (error) {
      console.error('Failed to start server:', error)
      process.exit(1)
   }
})()