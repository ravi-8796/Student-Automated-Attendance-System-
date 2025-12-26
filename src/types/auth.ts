export type UserRole = 'admin' | 'faculty' | 'student'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  department?: string
  year?: number
}

export interface LoginCredentials {
  email: string
  password: string
  role: UserRole
}

export interface AuthContextType {
  user: User | null
  login: (credentials: LoginCredentials) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}
