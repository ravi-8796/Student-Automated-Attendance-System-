/* eslint-disable @typescript-eslint/no-explicit-any */
// Client-side data storage using localStorage
export const storage = {
  students: {
    getAll: (): any[] => {
      if (typeof window === 'undefined') return []
      const data = localStorage.getItem('students')
      return data ? JSON.parse(data) : []
    },
    save: (students: any[]) => {
      if (typeof window === 'undefined') return
      localStorage.setItem('students', JSON.stringify(students))
    },
    add: (student: any) => {
      const students = storage.students.getAll()
      const newStudent = {
        id: Date.now().toString(),
        ...student,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      students.push(newStudent)
      storage.students.save(students)
      return newStudent
    },
    findById: (id: string) => {
      const students = storage.students.getAll()
      return students.find(s => s.id === id) || null
    }
  },
  
  classes: {
    getAll: (): any[] => {
      if (typeof window === 'undefined') return []
      const data = localStorage.getItem('classes')
      return data ? JSON.parse(data) : []
    },
    save: (classes: any[]) => {
      if (typeof window === 'undefined') return
      localStorage.setItem('classes', JSON.stringify(classes))
    },
    add: (classData: any) => {
      const classes = storage.classes.getAll()
      const newClass = {
        id: Date.now().toString(),
        ...classData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      classes.push(newClass)
      storage.classes.save(classes)
      return newClass
    },
    findById: (id: string) => {
      const classes = storage.classes.getAll()
      return classes.find(c => c.id === id) || null
    }
  },
  
  sessions: {
    getAll: (): any[] => {
      if (typeof window === 'undefined') return []
      const data = localStorage.getItem('sessions')
      return data ? JSON.parse(data) : []
    },
    save: (sessions: any[]) => {
      if (typeof window === 'undefined') return
      localStorage.setItem('sessions', JSON.stringify(sessions))
    },
    add: (session: any) => {
      const sessions = storage.sessions.getAll()
      const newSession = {
        id: Date.now().toString(),
        ...session,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      sessions.push(newSession)
      storage.sessions.save(sessions)
      return newSession
    },
    findById: (id: string) => {
      const sessions = storage.sessions.getAll()
      return sessions.find(s => s.id === id) || null
    },
    findByQrCode: (qrCode: string) => {
      const sessions = storage.sessions.getAll()
      return sessions.find(s => s.qrCode === qrCode) || null
    },
    update: (id: string, updates: any) => {
      const sessions = storage.sessions.getAll()
      const index = sessions.findIndex(s => s.id === id)
      if (index !== -1) {
        sessions[index] = { ...sessions[index], ...updates, updatedAt: new Date().toISOString() }
        storage.sessions.save(sessions)
        return sessions[index]
      }
      return null
    }
  },
  
  attendance: {
    getAll: (): any[] => {
      if (typeof window === 'undefined') return []
      const data = localStorage.getItem('attendance')
      return data ? JSON.parse(data) : []
    },
    save: (attendance: any[]) => {
      if (typeof window === 'undefined') return
      localStorage.setItem('attendance', JSON.stringify(attendance))
    },
    add: (attendance: any) => {
      const attendances = storage.attendance.getAll()
      const newAttendance = {
        id: Date.now().toString(),
        ...attendance,
        timestamp: new Date().toISOString(),
        createdAt: new Date().toISOString()
      }
      attendances.push(newAttendance)
      storage.attendance.save(attendances)
      return newAttendance
    },
    upsert: (studentId: string, sessionId: string, status: string) => {
      const attendances = storage.attendance.getAll()
      const existing = attendances.find(a => a.studentId === studentId && a.sessionId === sessionId)
      
      if (existing) {
        const index = attendances.indexOf(existing)
        attendances[index] = { ...existing, status, timestamp: new Date().toISOString() }
        storage.attendance.save(attendances)
        return attendances[index]
      } else {
        const newAttendance = {
          id: Date.now().toString(),
          studentId,
          sessionId,
          status,
          timestamp: new Date().toISOString(),
          createdAt: new Date().toISOString()
        }
        attendances.push(newAttendance)
        storage.attendance.save(attendances)
        return newAttendance
      }
    }
  }
}
