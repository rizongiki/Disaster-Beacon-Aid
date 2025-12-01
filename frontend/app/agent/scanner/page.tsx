'use client'

import { useEffect, useState, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import Layout from '@/components/Layout'
import { useRouter } from 'next/navigation'
import { Html5Qrcode } from 'html5-qrcode'

interface Package {
  id: string
  qrCode: string
  description: string | null
  status: string
  donation: {
    id: string
    amount: number
    currency: string
  }
  deliveryProof: any | null
}

export default function ScannerPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [scanning, setScanning] = useState(false)
  const [packageData, setPackageData] = useState<Package | null>(null)
  const [showDeliveryForm, setShowDeliveryForm] = useState(false)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    latitude: '',
    longitude: '',
    notes: ''
  })
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const videoElementId = 'qr-reader'

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
      return
    }
    if (user && user.role !== 'FIELD_AGENT') {
      router.push('/')
      return
    }
    return () => {
      stopScanning()
    }
  }, [user, authLoading, router])

  const startScanning = async () => {
    try {
      const scanner = new Html5Qrcode(videoElementId)
      scannerRef.current = scanner

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          handleQRScan(decodedText)
        },
        (errorMessage) => {
          // Ignore scanning errors
        }
      )
      setScanning(true)
    } catch (error) {
      console.error('Failed to start scanner:', error)
      alert('Failed to start camera. Please ensure you have granted camera permissions.')
    }
  }

  const stopScanning = () => {
    if (scannerRef.current) {
      scannerRef.current.stop().catch(() => {})
      scannerRef.current.clear()
      scannerRef.current = null
    }
    setScanning(false)
  }

  const handleQRScan = async (qrCode: string) => {
    stopScanning()
    try {
      const response = await api.get(`/packages/qr/${qrCode}`)
      const package_ = response.data.package
      
      if (package_.deliveryProof) {
        alert('This package has already been delivered!')
        setPackageData(null)
        return
      }
      
      setPackageData(package_)
      setShowDeliveryForm(true)
      
      // Get current location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setFormData({
              ...formData,
              latitude: position.coords.latitude.toString(),
              longitude: position.coords.longitude.toString()
            })
          },
          (error) => {
            console.error('Geolocation error:', error)
          }
        )
      }
    } catch (error: any) {
      if (error.response?.status === 404) {
        alert('Package not found!')
      } else {
        alert('Failed to fetch package data')
      }
      setPackageData(null)
    }
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setPhotoFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmitDelivery = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!photoFile || !packageData) {
      alert('Please upload a delivery photo')
      return
    }

    try {
      // Upload photo
      const formDataUpload = new FormData()
      formDataUpload.append('photo', photoFile)
      
      const uploadResponse = await api.post('/upload/photo', formDataUpload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      const photoUrl = uploadResponse.data.photoUrl

      // Submit delivery proof
      await api.post('/deliveries', {
        packageId: packageData.id,
        photoUrl,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        notes: formData.notes || undefined
      })

      alert('Delivery proof submitted successfully!')
      setPackageData(null)
      setShowDeliveryForm(false)
      setPhotoFile(null)
      setPhotoPreview(null)
      setFormData({ latitude: '', longitude: '', notes: '' })
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to submit delivery proof')
    }
  }

  if (authLoading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title="Scan QR Code">
      <div className="max-w-2xl mx-auto">
        {!showDeliveryForm ? (
          <div>
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="text-center mb-4">
                <h2 className="text-xl font-semibold mb-2">Scan Package QR Code</h2>
                <p className="text-sm text-gray-600">
                  Point your camera at the QR code on the package
                </p>
              </div>
              
              <div id={videoElementId} className="w-full max-w-md mx-auto aspect-square rounded-lg overflow-hidden bg-black"></div>
              
              <div className="mt-4 text-center">
                {!scanning ? (
                  <button
                    onClick={startScanning}
                    className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Start Scanning
                  </button>
                ) : (
                  <button
                    onClick={stopScanning}
                    className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Stop Scanning
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Submit Delivery Proof</h2>
            
            {packageData && (
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium">Package Details:</p>
                <p className="text-xs text-gray-600">Package ID: {packageData.id.slice(0, 8)}</p>
                {packageData.description && (
                  <p className="text-sm text-gray-700 mt-1">{packageData.description}</p>
                )}
              </div>
            )}

            <form onSubmit={handleSubmitDelivery} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Delivery Photo *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
                {photoPreview && (
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="mt-2 w-full max-w-xs rounded-lg"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Latitude *
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Longitude *
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes (optional)
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  rows={3}
                />
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  className="flex-1 bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Submit Delivery Proof
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDeliveryForm(false)
                    setPackageData(null)
                    setPhotoFile(null)
                    setPhotoPreview(null)
                    setFormData({ latitude: '', longitude: '', notes: '' })
                  }}
                  className="flex-1 bg-gray-200 text-gray-800 py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </Layout>
  )
}

