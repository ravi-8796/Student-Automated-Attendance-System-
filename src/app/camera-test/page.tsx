'use client'

import { useState, useRef, useEffect } from 'react'
import { Camera, CameraOff } from 'lucide-react'

export default function CameraTestPage() {
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [cameraLoading, setCameraLoading] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const startCamera = async () => {
    try {
      setCameraError(null)
      setCameraLoading(true)
      
      console.log('Requesting camera access...')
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
        
        videoRef.current.onerror = (e) => {
          console.error('Video error:', e)
          setCameraLoading(false)
          setCameraError('Video playback error')
        }
        
        // Fallback timeout in case events don't fire
        setTimeout(() => {
          if (cameraLoading) {
            console.log('Timeout reached, stopping loading state')
            setCameraLoading(false)
          }
        }, 5000)
      }
    } catch (error) {
      console.error('Camera error:', error)
      setCameraLoading(false)
      setCameraError(`Camera error: ${error instanceof Error ? error.message : 'Unknown error'}`)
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

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Camera Test</h1>
        
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Test Camera Access</h2>
          
          <div className="space-y-4">
            {!cameraActive ? (
              <div className="w-full h-64 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center bg-gray-50">
                {cameraLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-gray-600">Starting camera...</p>
                  </>
                ) : (
                  <>
                    <Camera className="h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-gray-600 mb-4">Click to test camera access</p>
                    <button
                      onClick={startCamera}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      Start Camera Test
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-64 object-cover rounded-lg border border-gray-300"
                />
                <button
                  onClick={stopCamera}
                  className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full hover:bg-red-700"
                >
                  <CameraOff className="h-4 w-4" />
                </button>
              </div>
            )}
            
            {cameraError && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600">{cameraError}</p>
              </div>
            )}
            
            {cameraActive && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-600">✅ Camera is working! You can now go back to the scanner page.</p>
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-800 mb-2">Troubleshooting Tips:</h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Make sure you&apos;re using Chrome, Firefox, or Safari</li>
            <li>• Allow camera permissions when prompted</li>
            <li>• Check if another app is using your camera</li>
            <li>• Try refreshing the page if it doesn&apos;t work</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
