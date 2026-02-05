import { contextBridge } from 'electron'

// exposes platform info only -- backend comms are over HTTP, no IPC needed
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
})
