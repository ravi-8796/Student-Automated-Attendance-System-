'use client'

import { useState, useEffect, useRef } from 'react'
import { QrCode, CheckCircle, XCircle, AlertCircle, Camera, CameraOff } from 'lucide-react'
import { storage } from '@/lib/storage'
import jsQR from 'jsqr'

interface Student {
  id: string
  studentId: string
  name: string
  email: string
  department: string
  year: number
}

export default function ScanPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [selectedStudent, setSelectedStudent] = useState<string>('')
  const [qrCode, setQrCode] = useState('')
  const [scanning, setScanning] = useState(false)
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraLoading, setCameraLoading] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [result, setResult] = useState<{
    success: boolean
    message: string
    attendance?: {
      id: string
      studentId: string
      sessionId: string
      status: string
      timestamp: string
      student: {
        name: string
      }
      session: {
        class: {
          name: string
        }
      }
    }
  } | null>(null)

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = () => {
    try {
      const data = storage.students.getAll()
      setStudents(data)
    } catch (error) {
      console.error('Error fetching students:', error)
    }
  }

  const startCamera = async () => {
    try {
      setCameraError(null)
      setCameraLoading(true)
      
      console.log('Requesting camera access...')
      
      // Simple camera request without complex constraints
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true
      })
      
      console.log('Camera access granted!')
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
        setCameraActive(true)
        
        // Set up event listeners
        videoRef.current.onloadedmetadata = () => {
          console.log('Video metadata loaded')
          videoRef.current?.play()
        }
        
        videoRef.current.oncanplay = () => {
          console.log('Video can play, stopping loading state')
          setCameraLoading(false)
        }
        
        videoRef.current.onplay = () => {
          console.log('Video started playing')
        }
        
        videoRef.current.onerror = (e) => {
          console.error('Video error:', e)
          setCameraLoading(false)
          setCameraError('Video playback error')
        }
        
        // Debug: Log video element properties
        console.log('Video element:', videoRef.current)
        console.log('Stream tracks:', stream.getTracks())
        
        // Fallback timeout in case events don't fire
        setTimeout(() => {
          if (cameraLoading) {
            console.log('Timeout reached, stopping loading state')
            setCameraLoading(false)
          }
        }, 5000)
        
        // Start QR code detection after video starts
        setTimeout(() => {
          detectQRCode()
        }, 3000)
      }
    } catch (error) {
      console.error('Camera error:', error)
      setCameraLoading(false)
      
      let errorMessage = 'Camera error: '
      if (error instanceof Error) {
        if (error.name === 'NotAllowedError') {
          errorMessage = 'Camera permission denied. Please allow camera access and try again.'
        } else if (error.name === 'NotFoundError') {
          errorMessage = 'No camera found on this device.'
        } else {
          errorMessage += error.message
        }
      } else {
        errorMessage += 'Unknown error occurred'
      }
      
      setCameraError(errorMessage)
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    setCameraActive(false)
    setCameraError(null)
  }

  const detectQRCode = () => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')

    if (!context) return

    const scanFrame = () => {
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        context.drawImage(video, 0, 0, canvas.width, canvas.height)

        const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
        
        // Simple QR code detection using jsQR library
        // For now, we'll use a basic pattern matching approach
        try {
          // This is a simplified QR detection - in production, you'd use a proper QR library
          const qrData = detectQRPattern(imageData)
          if (qrData) {
            setQrCode(qrData)
            stopCamera()
            return
          }
        } catch (error) {
          console.error('QR detection error:', error)
        }
      }

      if (cameraActive) {
        requestAnimationFrame(scanFrame)
      }
    }

    scanFrame()
  }

  const detectQRPattern = (imageData: ImageData): string | null => {
    try {
      const code = jsQR(imageData.data, imageData.width, imageData.height)
      return code ? code.data : null
    } catch (error) {
      console.error('QR detection error:', error)
      return null
    }
  }

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [])


  const handleScan = () => {
    if (!selectedStudent || !qrCode.trim()) {
      setResult({
        success: false,
        message: 'Please select a student and enter a QR code'
      })
      return
    }

    setScanning(true)
    setResult(null)

    try {
      const session = storage.sessions.findByQrCode(qrCode.trim())
      
      if (!session) {
        setResult({
          success: false,
          message: 'Invalid QR code'
        })
        return
      }
      
      if (!session.isActive) {
        setResult({
          success: false,
          message: 'Session is not active'
        })
        return
      }
      
      const now = new Date()
      const sessionDate = new Date(session.date)
      const isLate = now > new Date(sessionDate.getTime() + 15 * 60 * 1000)
      
      const attendance = storage.attendance.upsert(
        selectedStudent,
        session.id,
        isLate ? 'late' : 'present'
      )
      
      const student = storage.students.findById(selectedStudent)
      const classData = storage.classes.findById(session.classId)
      
      setResult({
        success: true,
        message: isLate ? 'Attendance marked as late' : 'Attendance marked successfully',
        attendance: {
          ...attendance,
          student,
          session: { ...session, class: classData }
        }
      })
      setQrCode('')
    } catch {
      setResult({
        success: false,
        message: 'Error processing attendance'
      })
    } finally {
      setScanning(false)
    }
  }

  const clearResult = () => {
    setResult(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center">
              <QrCode className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">QR Code Scanner</h1>
                <p className="mt-2 text-gray-600">Scan QR codes to mark student attendance</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Attendance Scanner</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Student
                </label>
                <select
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Choose a student...</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} ({student.studentId}) - {student.department}
                    </option>
                  ))}
                </select>
              </div>

              {/* Camera Scanner */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  QR Code Scanner
                </label>
                <div className="relative">
                      {cameraActive ? (
                        <div className="relative">
                          <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-full h-64 object-cover rounded-lg border border-gray-300"
                            style={{ backgroundColor: '#000' }}
                          />
                          <canvas
                            ref={canvasRef}
                            className="hidden"
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-48 h-48 border-2 border-blue-500 border-dashed rounded-lg flex items-center justify-center bg-black bg-opacity-20">
                              <QrCode className="h-16 w-16 text-blue-500" />
                            </div>
                          </div>
                          <button
                            onClick={stopCamera}
                            className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full hover:bg-red-700"
                          >
                            <CameraOff className="h-4 w-4" />
                          </button>
                          {cameraLoading && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-lg">
                              <div className="text-white text-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                                <p>Loading camera...</p>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                    <div className="w-full h-64 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center bg-gray-50">
                      {cameraLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                          <p className="text-gray-600 mb-4">Starting camera...</p>
                        </>
                      ) : (
                        <>
                          <Camera className="h-12 w-12 text-gray-400 mb-4" />
                          <p className="text-gray-600 mb-4">Click to start camera scanner</p>
                          <button
                            onClick={startCamera}
                            disabled={cameraLoading}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center disabled:bg-gray-400"
                          >
                            <Camera className="h-4 w-4 mr-2" />
                            Start Camera
                          </button>
                        </>
                      )}
                    </div>
                  )}
                  
                  {cameraError && (
                    <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-600">{cameraError}</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  QR Code Data (Manual Input)
                </label>
                <textarea
                  value={qrCode}
                  onChange={(e) => setQrCode(e.target.value)}
                  placeholder="Paste QR code data here or scan with camera above..."
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <button
                onClick={handleScan}
                disabled={scanning || !selectedStudent || !qrCode.trim()}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {scanning ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <QrCode className="h-5 w-5 mr-2" />
                    Mark Attendance
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Instructions</h2>
            
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold text-sm">1</span>
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-gray-700">
                    Select the student from the dropdown list
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold text-sm">2</span>
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-gray-700">
                    Click &quot;Start Camera&quot; to scan QR codes with your device camera, or manually paste QR code data
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold text-sm">3</span>
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-gray-700">
                    Click &quot;Mark Attendance&quot; to record the attendance
                  </p>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                <div className="flex">
                  <Camera className="h-5 w-5 text-blue-400 mr-2" />
                  <div>
                    <h3 className="text-sm font-medium text-blue-800">Camera Access</h3>
                    <p className="text-sm text-blue-700 mt-1">
                      Allow camera access when prompted to scan QR codes. The camera will automatically detect and process QR codes.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
                <div className="flex">
                  <AlertCircle className="h-5 w-5 text-yellow-400 mr-2" />
                  <div>
                    <h3 className="text-sm font-medium text-yellow-800">Note</h3>
                    <p className="text-sm text-yellow-700 mt-1">
                      Students who arrive more than 15 minutes after the session start time will be marked as &quot;Late&quot;.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {result && (
          <div className="mt-8">
            <div className={`rounded-lg p-6 ${
              result.success 
                ? 'bg-green-50 border border-green-200' 
                : 'bg-red-50 border border-red-200'
            }`}>
              <div className="flex items-center">
                {result.success ? (
                  <CheckCircle className="h-6 w-6 text-green-500 mr-3" />
                ) : (
                  <XCircle className="h-6 w-6 text-red-500 mr-3" />
                )}
                <div className="flex-1">
                  <h3 className={`text-lg font-medium ${
                    result.success ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {result.success ? 'Success!' : 'Error'}
                  </h3>
                  <p className={`mt-1 text-sm ${
                    result.success ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {result.message}
                  </p>
                  {result.attendance && (
                    <div className="mt-3 text-sm text-green-700">
                      <p><strong>Student:</strong> {result.attendance.student.name}</p>
                      <p><strong>Class:</strong> {result.attendance.session.class.name}</p>
                      <p><strong>Status:</strong> {result.attendance.status}</p>
                      <p><strong>Time:</strong> {new Date(result.attendance.timestamp).toLocaleString()}</p>
                    </div>
                  )}
                </div>
                <button
                  onClick={clearResult}
                  className="ml-4 text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

