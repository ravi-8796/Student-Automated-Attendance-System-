'use client'

import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { TrendingUp, Users, Calendar, Award } from 'lucide-react'
import { storage } from '@/lib/storage'

interface AttendanceRecord {
  id: string
  studentId: string
  sessionId: string
  status: string
  timestamp: string
  session: {
    id: string
    classId: string
    date: string
    startTime: string
    endTime: string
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

interface SessionRecord {
  id: string
  classId: string
  date: string
  startTime: string
  endTime: string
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

interface StudentRecord {
  id: string
  studentId: string
  name: string
  email: string
  department: string
  year: number
}

interface AnalyticsData {
  attendanceByDay: Array<{
    date: string
    present: number
    late: number
    absent: number
  }>
  attendanceByClass: Array<{
    className: string
    attendanceRate: number
    totalStudents: number
  }>
  studentPerformance: Array<{
    studentName: string
    attendanceRate: number
    totalSessions: number
  }>
  monthlyTrends: Array<{
    month: string
    attendanceRate: number
  }>
}


export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    attendanceByDay: [],
    attendanceByClass: [],
    studentPerformance: [],
    monthlyTrends: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchAnalytics = () => {
    try {
      const attendances = storage.attendance.getAll()
      const sessions = storage.sessions.getAll()
      const students = storage.students.getAll()

      const analyticsData = processAnalyticsData(attendances, sessions, students)
      setAnalytics(analyticsData)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const processAnalyticsData = (attendances: AttendanceRecord[], sessions: SessionRecord[], students: StudentRecord[]) => {
    const attendanceByDay = processAttendanceByDay(attendances)
    const attendanceByClass = processAttendanceByClass(attendances, sessions)
    const studentPerformance = processStudentPerformance(attendances, students)
    const monthlyTrends = processMonthlyTrends(attendances)

    return {
      attendanceByDay,
      attendanceByClass,
      studentPerformance,
      monthlyTrends
    }
  }

  const processAttendanceByDay = (attendances: AttendanceRecord[]) => {
    const dayMap = new Map()
    
    attendances.forEach(attendance => {
      const date = new Date(attendance.timestamp).toLocaleDateString()
      if (!dayMap.has(date)) {
        dayMap.set(date, { present: 0, late: 0, absent: 0 })
      }
      
      const dayData = dayMap.get(date)
      if (attendance.status === 'present') dayData.present++
      else if (attendance.status === 'late') dayData.late++
      else if (attendance.status === 'absent') dayData.absent++
    })

    return Array.from(dayMap.entries()).map(([date, data]) => ({
      date,
      ...data
    })).slice(-7)
  }

  const processAttendanceByClass = (attendances: AttendanceRecord[], sessions: SessionRecord[]) => {
    const classMap = new Map()
    
    sessions.forEach(session => {
      const classId = session.classId
      const className = session.class.name
      const sessionAttendances = attendances.filter(a => a.sessionId === session.id)
      
      if (!classMap.has(classId)) {
        classMap.set(classId, {
          className,
          totalStudents: 0,
          presentCount: 0,
          totalSessions: 0
        })
      }
      
      const classData = classMap.get(classId)
      classData.totalStudents = Math.max(classData.totalStudents, sessionAttendances.length)
      classData.presentCount += sessionAttendances.filter(a => a.status === 'present' || a.status === 'late').length
      classData.totalSessions++
    })

    return Array.from(classMap.values()).map(classData => ({
      className: classData.className,
      attendanceRate: classData.totalSessions > 0 
        ? Math.round((classData.presentCount / (classData.totalStudents * classData.totalSessions)) * 100)
        : 0,
      totalStudents: classData.totalStudents
    }))
  }

  const processStudentPerformance = (attendances: AttendanceRecord[], students: StudentRecord[]) => {
    const studentMap = new Map()
    
    students.forEach(student => {
      const studentAttendances = attendances.filter(a => a.studentId === student.id)
      const presentCount = studentAttendances.filter(a => a.status === 'present' || a.status === 'late').length
      const attendanceRate = studentAttendances.length > 0 
        ? Math.round((presentCount / studentAttendances.length) * 100)
        : 0

      studentMap.set(student.id, {
        studentName: student.name,
        attendanceRate,
        totalSessions: studentAttendances.length
      })
    })

    return Array.from(studentMap.values())
      .sort((a, b) => b.attendanceRate - a.attendanceRate)
      .slice(0, 10)
  }

  const processMonthlyTrends = (attendances: AttendanceRecord[]) => {
    const monthMap = new Map()
    
    attendances.forEach(attendance => {
      const date = new Date(attendance.timestamp)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      
      if (!monthMap.has(monthKey)) {
        monthMap.set(monthKey, {
          month: monthName,
          present: 0,
          total: 0
        })
      }
      
      const monthData = monthMap.get(monthKey)
      monthData.total++
      if (attendance.status === 'present' || attendance.status === 'late') {
        monthData.present++
      }
    })

    return Array.from(monthMap.values()).map(monthData => ({
      month: monthData.month,
      attendanceRate: monthData.total > 0 
        ? Math.round((monthData.present / monthData.total) * 100)
        : 0
    })).slice(-6)
  }

  const overallStats = {
    totalAttendances: analytics.attendanceByDay.reduce((sum, day) => sum + day.present + day.late + day.absent, 0),
    averageAttendanceRate: analytics.attendanceByClass.length > 0 
      ? Math.round(analytics.attendanceByClass.reduce((sum, cls) => sum + cls.attendanceRate, 0) / analytics.attendanceByClass.length)
      : 0,
    topPerformingClass: analytics.attendanceByClass.length > 0 
      ? analytics.attendanceByClass.reduce((top, cls) => cls.attendanceRate > top.attendanceRate ? cls : top)
      : null,
    topPerformingStudent: analytics.studentPerformance.length > 0 
      ? analytics.studentPerformance[0]
      : null
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
                <p className="mt-2 text-gray-600">Attendance insights and trends</p>
              </div>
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
                <p className="text-sm font-medium text-gray-600">Total Attendances</p>
                <p className="text-2xl font-bold text-gray-900">{overallStats.totalAttendances}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg Attendance Rate</p>
                <p className="text-2xl font-bold text-gray-900">{overallStats.averageAttendanceRate}%</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Award className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Top Class</p>
                <p className="text-lg font-bold text-gray-900">
                  {overallStats.topPerformingClass?.className || 'N/A'}
                </p>
                <p className="text-sm text-gray-500">
                  {overallStats.topPerformingClass?.attendanceRate || 0}% attendance
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Calendar className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Top Student</p>
                <p className="text-lg font-bold text-gray-900">
                  {overallStats.topPerformingStudent?.studentName || 'N/A'}
                </p>
                <p className="text-sm text-gray-500">
                  {overallStats.topPerformingStudent?.attendanceRate || 0}% attendance
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Attendance by Day (Last 7 Days)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.attendanceByDay}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="present" stackId="a" fill="#10B981" name="Present" />
                <Bar dataKey="late" stackId="a" fill="#F59E0B" name="Late" />
                <Bar dataKey="absent" stackId="a" fill="#EF4444" name="Absent" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Class Performance</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.attendanceByClass}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="className" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="attendanceRate" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="attendanceRate" stroke="#3B82F6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Students</h3>
            <div className="space-y-3">
              {analytics.studentPerformance.slice(0, 5).map((student, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{student.studentName}</p>
                    <p className="text-sm text-gray-500">{student.totalSessions} sessions</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{student.attendanceRate}%</p>
                    <div className="w-20 bg-gray-200 rounded-full h-2 mt-1">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${student.attendanceRate}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
