'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import Layout from '@/components/Layout'
import { useRouter } from 'next/navigation'

interface Donation {
  id: string
  amount: number
  currency: string
  status: string
  donor: {
    id: string
    name: string
    email: string
  }
  packages: Package[]
  createdAt: string
}

interface Package {
  id: string
  qrCode: string
  qrCodeImage: string | null
  description: string | null
  status: string
  deliveryProof: any | null
}

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [donations, setDonations] = useState<Donation[]>([])
  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreatePackageForm, setShowCreatePackageForm] = useState(false)
  const [selectedDonationId, setSelectedDonationId] = useState('')
  const [packageDescription, setPackageDescription] = useState('')

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
      return
    }
    if (user && user.role !== 'ADMIN') {
      router.push('/')
      return
    }
    if (user) {
      fetchData()
    }
  }, [user, authLoading, router])

  const fetchData = async () => {
    try {
      const [donationsRes, packagesRes] = await Promise.all([
        api.get('/donations'),
        api.get('/packages')
      ])
      setDonations(donationsRes.data.donations)
      setPackages(packagesRes.data.packages)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApproveDonation = async (donationId: string) => {
    try {
      await api.patch(`/donations/${donationId}/status`, { status: 'APPROVED' })
      fetchData()
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to approve donation')
    }
  }

  const handleCreatePackage = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/packages', {
        donationId: selectedDonationId,
        description: packageDescription || undefined
      })
      setShowCreatePackageForm(false)
      setSelectedDonationId('')
      setPackageDescription('')
      fetchData()
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to create package')
    }
  }

  const handleUpdatePackageStatus = async (packageId: string, status: string) => {
    try {
      await api.patch(`/packages/${packageId}/status`, { status })
      fetchData()
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to update package status')
    }
  }

  const approvedDonations = donations.filter(d => d.status === 'APPROVED')

  if (authLoading || loading) {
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
    <Layout title="Admin Dashboard">
      <div className="mb-6 flex gap-4">
        <button
          onClick={() => setShowCreatePackageForm(!showCreatePackageForm)}
          className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          {showCreatePackageForm ? 'Cancel' : 'Create Package'}
        </button>
      </div>

      {showCreatePackageForm && (
        <div className="mb-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Create New Package</h2>
          <form onSubmit={handleCreatePackage} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Donation
              </label>
              <select
                value={selectedDonationId}
                onChange={(e) => setSelectedDonationId(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select a donation</option>
                {approvedDonations.map((donation) => (
                  <option key={donation.id} value={donation.id}>
                    ${donation.amount} {donation.currency} - {donation.donor.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description (optional)
              </label>
              <textarea
                value={packageDescription}
                onChange={(e) => setPackageDescription(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                rows={3}
              />
            </div>
            <button
              type="submit"
              className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
            >
              Create Package
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Pending Donations</h2>
          <div className="space-y-4">
            {donations.filter(d => d.status === 'PENDING').map((donation) => (
              <div key={donation.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">${donation.amount} {donation.currency}</p>
                    <p className="text-sm text-gray-600">{donation.donor.name}</p>
                    <p className="text-xs text-gray-500">{donation.donor.email}</p>
                  </div>
                  <button
                    onClick={() => handleApproveDonation(donation.id)}
                    className="bg-green-600 text-white px-4 py-1 rounded text-sm hover:bg-green-700"
                  >
                    Approve
                  </button>
                </div>
              </div>
            ))}
            {donations.filter(d => d.status === 'PENDING').length === 0 && (
              <p className="text-gray-600 text-sm">No pending donations</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">All Packages</h2>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {packages.map((pkg) => (
              <div key={pkg.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="text-sm font-medium">Package {pkg.id.slice(0, 8)}</p>
                    <p className="text-xs text-gray-600">Status: {pkg.status}</p>
                  </div>
                  <select
                    value={pkg.status}
                    onChange={(e) => handleUpdatePackageStatus(pkg.id, e.target.value)}
                    className="text-xs border rounded px-2 py-1"
                  >
                    <option value="CREATED">Created</option>
                    <option value="IN_TRANSIT">In Transit</option>
                    <option value="DELIVERED">Delivered</option>
                  </select>
                </div>
                {pkg.qrCodeImage && (
                  <img
                    src={pkg.qrCodeImage}
                    alt="QR Code"
                    className="w-24 h-24 mt-2"
                  />
                )}
                {pkg.description && (
                  <p className="text-xs text-gray-700 mt-2">{pkg.description}</p>
                )}
                {pkg.deliveryProof && (
                  <div className="mt-2 pt-2 border-t">
                    <p className="text-xs text-green-600 font-semibold">✓ Delivered</p>
                  </div>
                )}
              </div>
            ))}
            {packages.length === 0 && (
              <p className="text-gray-600 text-sm">No packages yet</p>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

