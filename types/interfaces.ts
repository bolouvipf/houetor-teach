// types/interfaces.ts

export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  STUDENT = 'student'
}

export interface Profile {
  id: string
  email: string
  fullName: string
  role: UserRole
  avatarUrl?: string
  createdAt: Date
}

export interface Session {
  id: string
  title: string
  createdBy: Profile
  adminIds: string[]
  status: 'active' | 'completed'
  maxStudents: number
  paid: boolean
  createdAt: Date
}

export interface Participant {
  id: string
  sessionId: string
  userId: string
  role: UserRole
  handRaised: boolean
  screenActive: boolean
  webcamActive: boolean
  joinedAt: Date
}

export interface HandRaiseEvent {
  participantId: string
  sessionId: string
  timestamp: Date
  resolvedStatus: 'resolved' | 'pending'
}

export interface LiveKitToken {
  roomId: string
  participantIdentity: string
}