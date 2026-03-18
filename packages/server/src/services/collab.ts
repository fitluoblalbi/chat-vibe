import type { Server as SocketIOServer } from 'socket.io'

export interface PresenceData {
  userId: string
  displayName: string
  color: string
  activeFile?: string
  cursorLine?: number
}

// Assign a unique color per user
const COLLAB_COLORS = [
  '#7c6ef5', '#5fd4a4', '#f5a157', '#f07070',
  '#60a5fa', '#f472b6', '#34d399', '#fbbf24',
]

let colorIndex = 0
const roomPresence = new Map<string, Map<string, PresenceData>>()

export function registerCollabHandlers(io: SocketIOServer) {
  io.on('connection', (socket) => {
    console.log(`[collab] socket connected: ${socket.id}`)

    // ─── Join a collab room ───
    socket.on('room:join', ({ roomId, userId, displayName }: { roomId: string; userId: string; displayName: string }) => {
      socket.join(roomId)

      const color = COLLAB_COLORS[colorIndex % COLLAB_COLORS.length]
      colorIndex++

      const presence: PresenceData = { userId, displayName, color }

      if (!roomPresence.has(roomId)) roomPresence.set(roomId, new Map())
      roomPresence.get(roomId)!.set(socket.id, presence)

      // Send current presence to the joining user
      const others = Array.from(roomPresence.get(roomId)!.values()).filter(
        (p) => p.userId !== userId
      )
      socket.emit('room:presence', others)

      // Notify others this user joined
      socket.to(roomId).emit('user:joined', presence)

      console.log(`[collab] ${displayName} joined room ${roomId}`)
    })

    // ─── Cursor / presence update ───
    socket.on('presence:update', (data: Partial<PresenceData> & { roomId: string }) => {
      const { roomId, ...update } = data
      const presence = roomPresence.get(roomId)?.get(socket.id)
      if (!presence) return
      Object.assign(presence, update)
      socket.to(roomId).emit('presence:update', { socketId: socket.id, ...update })
    })

    // ─── Document operations (Phase 3: Yjs CRDT) ───
    socket.on('doc:update', ({ roomId, update }: { roomId: string; update: unknown }) => {
      // Will be replaced with Yjs awareness/update in Phase 3
      socket.to(roomId).emit('doc:update', { socketId: socket.id, update })
    })

    // ─── Shared AI message ───
    socket.on('ai:message', ({ roomId, message }: { roomId: string; message: unknown }) => {
      io.to(roomId).emit('ai:message', { socketId: socket.id, message })
    })

    // ─── Disconnect ───
    socket.on('disconnect', () => {
      for (const [roomId, users] of roomPresence.entries()) {
        if (users.has(socket.id)) {
          const leaving = users.get(socket.id)!
          users.delete(socket.id)
          socket.to(roomId).emit('user:left', { socketId: socket.id, userId: leaving.userId })
          if (users.size === 0) roomPresence.delete(roomId)
        }
      }
      console.log(`[collab] socket disconnected: ${socket.id}`)
    })
  })
}
