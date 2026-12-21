export type Role = 'admin' | 'seller' | 'bidder'

export interface User {
  id: number
  name?: string
  email: string
  role: Role
}