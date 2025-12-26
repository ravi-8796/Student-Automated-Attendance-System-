'use client'

import { useState, useEffect } from 'react'
import { Users, BookOpen, Calendar, BarChart3, QrCode, Clock, CheckCircle, AlertCircle, User } from 'lucide-react'
import { storage } from '@/lib/storage'
import { useAuth } from '@/contexts/AuthContext'
import ProtectedRoute from '@/components/ProtectedRoute'
import AuthenticatedLayout from '@/components/AuthenticatedLayout'

interface Stats {
  totalStudents: number
  totalClasses: number
  totalSessions: number
  attendanceRate: number
}

function DashboardContent() {
  const { user } = useAuth()
  const [stats, setStats] = useState<Stats>({
    totalStudents: 0,
    totalClasses: 0,
    totalSessions: 0,
    attendanceRate: 0
  })

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = () => {
    try {
      const students = storage.students.getAll()
      const classes = storage.classes.getAll()
      const sessions = storage.sessions.getAll()
      const attendances = storage.attendance.getAll()
      
      const presentCount = attendances.filter((a) => a.status === 'present' || a.status === 'late').length
      const totalAttendance = attendances.length
      const attendanceRate = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0
      
      setStats({
        totalStudents: students.length,
        totalClasses: classes.length,
        totalSessions: sessions.length,
        attendanceRate
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const getRoleSpecificContent = () => {
    if (!user) return null

    switch (user.role) {
      case 'admin':
        return (
          <div className="min-h-screen bg-gray-50">
            <div className="bg-white shadow">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="py-4 md:py-6">
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                  <p className="mt-2 text-sm md:text-base text-gray-600">Complete system overview and management</p>
                </div>
              </div>
            </div>
            {renderAdminDashboard()}
          </div>
        )
      
      case 'faculty':
        return (
          <div className="min-h-screen bg-gray-50">
            <div className="bg-white shadow">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="py-4 md:py-6">
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Faculty Dashboard</h1>
                  <p className="mt-2 text-sm md:text-base text-gray-600">Manage your classes and track attendance</p>
                </div>
              </div>
            </div>
            {renderFacultyDashboard()}
          </div>
        )
      
      case 'student':
        return (
          <div className="min-h-screen bg-gray-50">
            <div className="bg-white shadow">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="py-4 md:py-6">
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Student Portal</h1>
                  <p className="mt-2 text-sm md:text-base text-gray-600">View your attendance and class information</p>
                </div>
              </div>
            </div>
            {renderStudentDashboard()}
          </div>
        )
      
      default:
        return null
    }
  }

  const renderAdminDashboard = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-5 w-5 md:h-6 md:w-6 text-blue-600" />
            </div>
            <div className="ml-3 md:ml-4">
              <p className="text-xs md:text-sm font-medium text-gray-600">Total Students</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{stats.totalStudents}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <BookOpen className="h-5 w-5 md:h-6 md:w-6 text-green-600" />
            </div>
            <div className="ml-3 md:ml-4">
              <p className="text-xs md:text-sm font-medium text-gray-600">Total Classes</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{stats.totalClasses}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Calendar className="h-5 w-5 md:h-6 md:w-6 text-purple-600" />
            </div>
            <div className="ml-3 md:ml-4">
              <p className="text-xs md:text-sm font-medium text-gray-600">Total Sessions</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{stats.totalSessions}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <BarChart3 className="h-5 w-5 md:h-6 md:w-6 text-orange-600" />
            </div>
            <div className="ml-3 md:ml-4">
              <p className="text-xs md:text-sm font-medium text-gray-600">Attendance Rate</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{stats.attendanceRate}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <div className="bg-white rounded-lg shadow">
          <div className="px-4 md:px-6 py-3 md:py-4 border-b border-gray-200">
            <h3 className="text-base md:text-lg font-medium text-gray-900">Quick Actions</h3>
          </div>
          <div className="p-4 md:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:space-y-4 md:space-y-0">
              <a
                href="/students"
                className="block w-full bg-blue-600 text-white text-center py-2 px-3 md:px-4 rounded-lg hover:bg-blue-700 transition-colors text-sm md:text-base"
              >
                Manage Students
              </a>
              <a
                href="/classes"
                className="block w-full bg-green-600 text-white text-center py-2 px-3 md:px-4 rounded-lg hover:bg-green-700 transition-colors text-sm md:text-base"
              >
                Manage Classes
              </a>
              <a
                href="/sessions"
                className="block w-full bg-purple-600 text-white text-center py-2 px-3 md:px-4 rounded-lg hover:bg-purple-700 transition-colors text-sm md:text-base"
              >
                Manage Sessions
              </a>
              <a
                href="/attendance"
                className="block w-full bg-orange-600 text-white text-center py-2 px-3 md:px-4 rounded-lg hover:bg-orange-700 transition-colors text-sm md:text-base"
              >
                View Attendance
              </a>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="px-4 md:px-6 py-3 md:py-4 border-b border-gray-200">
            <h3 className="text-base md:text-lg font-medium text-gray-900">System Features</h3>
          </div>
          <div className="p-4 md:p-6">
            <ul className="space-y-2 md:space-y-3 text-sm md:text-base text-gray-600">
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3 flex-shrink-0"></div>
                QR Code based attendance marking
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3 flex-shrink-0"></div>
                Real-time attendance tracking
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3 flex-shrink-0"></div>
                Analytics and reporting
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3 flex-shrink-0"></div>
                Student and class management
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3 flex-shrink-0"></div>
                Late attendance detection
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )

  const renderFacultyDashboard = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <BookOpen className="h-5 w-5 md:h-6 md:w-6 text-blue-600" />
            </div>
            <div className="ml-3 md:ml-4">
              <p className="text-xs md:text-sm font-medium text-gray-600">My Classes</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{stats.totalClasses}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Calendar className="h-5 w-5 md:h-6 md:w-6 text-green-600" />
            </div>
            <div className="ml-3 md:ml-4">
              <p className="text-xs md:text-sm font-medium text-gray-600">Active Sessions</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{stats.totalSessions}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <BarChart3 className="h-5 w-5 md:h-6 md:w-6 text-orange-600" />
            </div>
            <div className="ml-3 md:ml-4">
              <p className="text-xs md:text-sm font-medium text-gray-600">Attendance Rate</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{stats.attendanceRate}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <div className="bg-white rounded-lg shadow">
          <div className="px-4 md:px-6 py-3 md:py-4 border-b border-gray-200">
            <h3 className="text-base md:text-lg font-medium text-gray-900">Quick Actions</h3>
          </div>
          <div className="p-4 md:p-6">
            <div className="space-y-3">
              <a
                href="/sessions"
                className="block w-full bg-blue-600 text-white text-center py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <QrCode className="h-4 w-4 inline mr-2" />
                Create New Session
              </a>
              <a
                href="/scan"
                className="block w-full bg-green-600 text-white text-center py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
              >
                <QrCode className="h-4 w-4 inline mr-2" />
                Scan QR Code
              </a>
              <a
                href="/attendance"
                className="block w-full bg-purple-600 text-white text-center py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors"
              >
                <BarChart3 className="h-4 w-4 inline mr-2" />
                View Attendance
              </a>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="px-4 md:px-6 py-3 md:py-4 border-b border-gray-200">
            <h3 className="text-base md:text-lg font-medium text-gray-900">Recent Activity</h3>
          </div>
          <div className="p-4 md:p-6">
            <div className="space-y-3">
              <div className="flex items-center text-sm text-gray-600">
                <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                Session created successfully
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Clock className="h-4 w-4 text-blue-500 mr-2" />
                QR code generated for today&apos;s class
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <AlertCircle className="h-4 w-4 text-orange-500 mr-2" />
                5 students marked as late
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderStudentDashboard = () => {
    const studentAttendances = storage.attendance.getAll().filter(a => a.studentId === user?.id)
    const presentCount = studentAttendances.filter(a => a.status === 'present' || a.status === 'late').length
    const attendanceRate = studentAttendances.length > 0 ? Math.round((presentCount / studentAttendances.length) * 100) : 0

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
          <div className="bg-white rounded-lg shadow p-4 md:p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-5 w-5 md:h-6 md:w-6 text-green-600" />
              </div>
              <div className="ml-3 md:ml-4">
                <p className="text-xs md:text-sm font-medium text-gray-600">Present Days</p>
                <p className="text-xl md:text-2xl font-bold text-gray-900">{presentCount}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 md:p-6">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Clock className="h-5 w-5 md:h-6 md:w-6 text-orange-600" />
              </div>
              <div className="ml-3 md:ml-4">
                <p className="text-xs md:text-sm font-medium text-gray-600">Late Days</p>
                <p className="text-xl md:text-2xl font-bold text-gray-900">
                  {studentAttendances.filter(a => a.status === 'late').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 md:p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <BarChart3 className="h-5 w-5 md:h-6 md:w-6 text-blue-600" />
              </div>
              <div className="ml-3 md:ml-4">
                <p className="text-xs md:text-sm font-medium text-gray-600">Attendance Rate</p>
                <p className="text-xl md:text-2xl font-bold text-gray-900">{attendanceRate}%</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
          <div className="bg-white rounded-lg shadow">
            <div className="px-4 md:px-6 py-3 md:py-4 border-b border-gray-200">
              <h3 className="text-base md:text-lg font-medium text-gray-900">Quick Actions</h3>
            </div>
            <div className="p-4 md:p-6">
              <div className="space-y-3">
                <a
                  href="/student"
                  className="block w-full bg-blue-600 text-white text-center py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <User className="h-4 w-4 inline mr-2" />
                  View My Attendance
                </a>
                <a
                  href="/scan"
                  className="block w-full bg-green-600 text-white text-center py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
                >
                  <QrCode className="h-4 w-4 inline mr-2" />
                  Mark Attendance
                </a>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow">
            <div className="px-4 md:px-6 py-3 md:py-4 border-b border-gray-200">
              <h3 className="text-base md:text-lg font-medium text-gray-900">Recent Attendance</h3>
            </div>
            <div className="p-4 md:p-6">
              <div className="space-y-3">
                {studentAttendances.slice(-3).reverse().map((attendance, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">
                      {new Date(attendance.timestamp).toLocaleDateString()}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      attendance.status === 'present' 
                        ? 'bg-green-100 text-green-800'
                        : attendance.status === 'late'
                        ? 'bg-orange-100 text-orange-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {attendance.status}
                    </span>
                  </div>
                ))}
                {studentAttendances.length === 0 && (
                  <p className="text-gray-500 text-sm">No attendance records yet</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return getRoleSpecificContent()
}

export default function Dashboard() {
  return (
    <AuthenticatedLayout>
      <ProtectedRoute redirectTo="/login">
        <DashboardContent />
      </ProtectedRoute>
    </AuthenticatedLayout>
  )
}