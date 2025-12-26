'use client'

import { useState, useEffect } from 'react'
import { Plus, Play, Pause, QrCode, Calendar, Clock } from 'lucide-react'
import QRCode from 'react-qr-code'
import { storage } from '@/lib/storage'

interface Class {
  id: string
  name: string
  subject: string
  department: string
  year: number
  semester: number
  instructor: string
  schedule: string
  room?: string
}

interface Session {
  id: string
  classId: string
  date: string
  startTime: string
  endTime: string
  qrCode?: string
  isActive: boolean
  createdAt: string
  class: Class
  attendances: Array<{
    id: string
    studentId: string
    sessionId: string
    status: string
    timestamp: string
  }>
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [classes, setClasses] = useState<Class[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showQRModal, setShowQRModal] = useState(false)
  const [selectedSession, setSelectedSession] = useState<Session | null>(null)
  const [formData, setFormData] = useState({
    classId: '',
    date: '',
    startTime: '',
    endTime: ''
  })

  useEffect(() => {
    fetchSessions()
    fetchClasses()
  }, [])

  const fetchSessions = () => {
    try {
      const data = storage.sessions.getAll()
      const sessionsWithData = data.map(session => {
        const classData = storage.classes.findById(session.classId)
        const attendances = storage.attendance.getAll().filter(a => a.sessionId === session.id)
        return {
          ...session,
          class: classData,
          attendances: attendances.map(a => ({
            ...a,
            student: storage.students.findById(a.studentId)
          }))
        }
      })
      setSessions(sessionsWithData)
    } catch (error) {
      console.error('Error fetching sessions:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchClasses = () => {
    try {
      const data = storage.classes.getAll()
      setClasses(data)
    } catch (error) {
      console.error('Error fetching classes:', error)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const qrCodeData = `${formData.classId}-${Date.now()}`
      
      storage.sessions.add({
        classId: formData.classId,
        date: new Date(formData.date).toISOString(),
        startTime: formData.startTime,
        endTime: formData.endTime,
        qrCode: qrCodeData,
        isActive: false
      })
      
      fetchSessions()
      setShowModal(false)
      setFormData({
        classId: '',
        date: '',
        startTime: '',
        endTime: ''
      })
    } catch (error) {
      console.error('Error creating session:', error)
    }
  }

  const toggleSession = (sessionId: string, isActive: boolean) => {
    try {
      storage.sessions.update(sessionId, { isActive: !isActive })
      fetchSessions()
    } catch (error) {
      console.error('Error toggling session:', error)
    }
  }

  const showQRCode = (session: Session) => {
    setSelectedSession(session)
    setShowQRModal(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading sessions...</p>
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
                <h1 className="text-3xl font-bold text-gray-900">Class Sessions</h1>
                <p className="mt-2 text-gray-600">Manage class sessions and QR codes</p>
              </div>
              <button
                onClick={() => setShowModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
              >
                <Plus className="h-5 w-5 mr-2" />
                Create Session
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sessions.map((session) => (
            <div key={session.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{session.class.name}</h3>
                  <p className="text-sm text-gray-600">{session.class.subject}</p>
                  <p className="text-xs text-gray-500">{session.class.department} - Year {session.class.year}</p>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  session.isActive 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {session.isActive ? 'Active' : 'Inactive'}
                </div>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="h-4 w-4 mr-2" />
                  {new Date(session.date).toLocaleDateString()}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="h-4 w-4 mr-2" />
                  {session.startTime} - {session.endTime}
                </div>
                <div className="text-sm text-gray-600">
                  Instructor: {session.class.instructor}
                </div>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => toggleSession(session.id, session.isActive)}
                  className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    session.isActive
                      ? 'bg-red-100 text-red-700 hover:bg-red-200'
                      : 'bg-green-100 text-green-700 hover:bg-green-200'
                  }`}
                >
                  {session.isActive ? (
                    <>
                      <Pause className="h-4 w-4 mr-1 inline" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-1 inline" />
                      Start
                    </>
                  )}
                </button>
                <button
                  onClick={() => showQRCode(session)}
                  className="px-3 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
                >
                  <QrCode className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  Attendance: {session.attendances.length} students
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Session</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Class</label>
                  <select
                    required
                    value={formData.classId}
                    onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Class</option>
                    {classes.map((classItem) => (
                      <option key={classItem.id} value={classItem.id}>
                        {classItem.name} - {classItem.subject}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Start Time</label>
                    <input
                      type="time"
                      required
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">End Time</label>
                    <input
                      type="time"
                      required
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    Create Session
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showQRModal && selectedSession && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">QR Code for Attendance</h3>
              <div className="bg-white p-4 rounded-lg border-2 border-gray-200 mb-4">
                <QRCode value={selectedSession.qrCode || ''} size={200} />
              </div>
              <p className="text-sm text-gray-600 mb-4">
                Students can scan this QR code to mark their attendance
              </p>
              <p className="text-xs text-gray-500 mb-4">
                Session: {selectedSession.class.name}<br />
                Date: {new Date(selectedSession.date).toLocaleDateString()}<br />
                Time: {selectedSession.startTime} - {selectedSession.endTime}
              </p>
              <button
                onClick={() => setShowQRModal(false)}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
