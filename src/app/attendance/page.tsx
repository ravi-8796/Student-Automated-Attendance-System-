'use client'

import { useState, useEffect } from 'react'
import { QrCode, Users, CheckCircle, XCircle, Clock, Search } from 'lucide-react'
import { storage } from '@/lib/storage'

interface Attendance {
  id: string
  studentId: string
  sessionId: string
  status: string
  timestamp: string
  student: {
    id: string
    studentId: string
    name: string
    email: string
    department: string
    year: number
  }
  session: {
    id: string
    classId: string
    date: string
    startTime: string
    endTime: string
    isActive: boolean
    class: {
      id: string
      name: string
      subject: string
      department: string
      year: number
      semester: number
      instructor: string
    }
  }
}

export default function AttendancePage() {
  const [attendances, setAttendances] = useState<Attendance[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSession, setSelectedSession] = useState<string>('')
  const [sessions, setSessions] = useState<Array<{
    id: string
    classId: string
    date: string
    startTime: string
    endTime: string
    class: {
      id: string
      name: string
      subject: string
    }
  }>>([])

  useEffect(() => {
    fetchAttendances()
    fetchSessions()
  }, [])

  const fetchAttendances = () => {
    try {
      const data = storage.attendance.getAll()
      const attendancesWithData = data.map(attendance => {
        const student = storage.students.findById(attendance.studentId)
        const session = storage.sessions.findById(attendance.sessionId)
        const classData = session ? storage.classes.findById(session.classId) : null
        
        return {
          ...attendance,
          student,
          session: session ? { ...session, class: classData } : null
        }
      })
      setAttendances(attendancesWithData)
    } catch (error) {
      console.error('Error fetching attendances:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSessions = () => {
    try {
      const data = storage.sessions.getAll()
      const sessionsWithData = data.map(session => {
        const classData = storage.classes.findById(session.classId)
        return {
          ...session,
          class: classData
        }
      })
      setSessions(sessionsWithData)
    } catch (error) {
      console.error('Error fetching sessions:', error)
    }
  }

  const filteredAttendances = attendances.filter((attendance: Attendance) => {
    const matchesSearch = 
      attendance.student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      attendance.student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      attendance.session.class.name.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesSession = selectedSession === '' || attendance.sessionId === selectedSession
    
    return matchesSearch && matchesSession
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'late':
        return <Clock className="h-5 w-5 text-yellow-500" />
      case 'absent':
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return <XCircle className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800'
      case 'late':
        return 'bg-yellow-100 text-yellow-800'
      case 'absent':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const attendanceStats = {
    total: filteredAttendances.length,
    present: filteredAttendances.filter(a => a.status === 'present').length,
    late: filteredAttendances.filter(a => a.status === 'late').length,
    absent: filteredAttendances.filter(a => a.status === 'absent').length
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading attendance records...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Attendance Records</h1>
                <p className="mt-2 text-gray-600">View and manage student attendance</p>
              </div>
              <a
                href="/scan"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
              >
                <QrCode className="h-5 w-5 mr-2" />
                Scan QR Code
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Records</p>
                <p className="text-2xl font-bold text-gray-900">{attendanceStats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Present</p>
                <p className="text-2xl font-bold text-gray-900">{attendanceStats.present}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Late</p>
                <p className="text-2xl font-bold text-gray-900">{attendanceStats.late}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Absent</p>
                <p className="text-2xl font-bold text-gray-900">{attendanceStats.absent}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Search attendance records..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <select
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Sessions</option>
                {sessions.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.class.name} - {new Date(session.date).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Class
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Session
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Timestamp
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredAttendances.map((attendance) => (
                  <tr key={attendance.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {attendance.student.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {attendance.student.studentId} - {attendance.student.department}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{attendance.session.class.name}</div>
                      <div className="text-sm text-gray-500">{attendance.session.class.subject}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(attendance.session.date).toLocaleDateString()}
                      <div className="text-xs text-gray-500">
                        {attendance.session.startTime} - {attendance.session.endTime}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getStatusIcon(attendance.status)}
                        <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(attendance.status)}`}>
                          {attendance.status.charAt(0).toUpperCase() + attendance.status.slice(1)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(attendance.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
