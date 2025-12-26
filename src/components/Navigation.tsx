'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { UserRole } from '@/types/auth'
import { 
  Home, 
  Users, 
  BookOpen, 
  Calendar, 
  QrCode, 
  BarChart3, 
  User,
  Menu,
  X,
  LogOut
} from 'lucide-react'
import { useState } from 'react'

const getNavigationByRole = (role: UserRole) => {
  const baseNavigation = [
    { name: 'Dashboard', href: '/', icon: Home, roles: ['admin', 'faculty', 'student'] },
    { name: 'Students', href: '/students', icon: Users, roles: ['admin', 'faculty'] },
    { name: 'Classes', href: '/classes', icon: BookOpen, roles: ['admin', 'faculty'] },
    { name: 'Sessions', href: '/sessions', icon: Calendar, roles: ['admin', 'faculty'] },
    { name: 'Scan QR', href: '/scan', icon: QrCode, roles: ['admin', 'faculty'] },
    { name: 'Attendance', href: '/attendance', icon: User, roles: ['admin', 'faculty'] },
    { name: 'Analytics', href: '/analytics', icon: BarChart3, roles: ['admin', 'faculty'] },
    { name: 'My Attendance', href: '/student', icon: User, roles: ['student'] },
  ]

  return baseNavigation.filter(item => item.roles.includes(role))
}

export default function Navigation() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  
  if (!user) return null
  
  const navigation = getNavigationByRole(user.role)

  return (
    <>
      {/* Desktop Navigation */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-50">
        <div className="flex-1 flex flex-col min-h-0 bg-gray-800">
          <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
            <div className="flex items-center flex-shrink-0 px-4">
              <div className="flex items-center">
                <QrCode className="h-8 w-8 text-blue-400" />
                <span className="ml-2 text-xl font-bold text-white">Attendance System</span>
              </div>
            </div>
            
            {/* User Info */}
            <div className="px-4 py-3 border-t border-gray-700">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-white" />
                  </div>
                </div>
                <div className="ml-3 flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-400 capitalize">
                    {user.role}
                  </p>
                </div>
              </div>
            </div>
            <nav className="mt-5 flex-1 px-2 space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                      isActive
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }`}
                  >
                    <item.icon
                      className={`mr-3 h-5 w-5 ${
                        isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                      }`}
                    />
                    {item.name}
                  </Link>
                )
              })}
            </nav>
            
            {/* Logout Button */}
            <div className="px-2 pb-4">
              <button
                onClick={logout}
                className="group flex items-center w-full px-2 py-2 text-sm font-medium text-gray-300 rounded-md hover:bg-gray-700 hover:text-white transition-colors"
              >
                <LogOut className="mr-3 h-5 w-5 text-gray-400 group-hover:text-white" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50">
        <div className="flex items-center justify-between px-4 py-3 bg-gray-800 shadow-lg">
          <div className="flex items-center">
            <QrCode className="h-6 w-6 text-blue-400" />
            <div className="ml-2">
              <div className="text-lg font-bold text-white">Attendance System</div>
              <div className="text-xs text-gray-400 capitalize">{user.role}</div>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-gray-400 hover:text-white p-2 rounded-md hover:bg-gray-700"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        
        {mobileMenuOpen && (
          <div className="bg-gray-800 px-2 pt-2 pb-3 space-y-1 shadow-lg border-t border-gray-700">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group flex items-center px-3 py-3 text-base font-medium rounded-md transition-colors ${
                    isActive
                      ? 'bg-gray-900 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <item.icon
                    className={`mr-3 h-5 w-5 ${
                      isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                    }`}
                  />
                  {item.name}
                </Link>
              )
            })}
            
            {/* Mobile Logout Button */}
            <div className="px-3 py-2 border-t border-gray-700">
              <button
                onClick={() => {
                  logout()
                  setMobileMenuOpen(false)
                }}
                className="group flex items-center w-full px-3 py-3 text-base font-medium text-gray-300 rounded-md hover:bg-gray-700 hover:text-white transition-colors"
              >
                <LogOut className="mr-3 h-5 w-5 text-gray-400 group-hover:text-white" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Spacer */}
      <div className="md:hidden h-16"></div>
    </>
  )
}
