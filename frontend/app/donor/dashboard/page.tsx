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
  description: string | null
  status: string
  createdAt: string
  packages: Package[]
}

interface Package {
  id: string
  qrCode: string
  description: string | null
  status: string
  deliveryProof: DeliveryProof | null
}

interface DeliveryProof {
  id: string
  photoUrl: string
  latitude: number
  longitude: number
  notes: string | null
  submittedAt: string
}

export default function DonorDashboard() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [donations, setDonations] = useState<Donation[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [formData, setFormData] = useState({
    amount: '',
    currency: 'USD',
    description: ''
  })

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
      return
    }
    if (user && user.role !== 'DONOR') {
      router.push('/')
      return
    }
    if (user) {
      fetchDonations()
    }
  }, [user, authLoading, router])

  const fetchDonations = async () => {
    try {
      const response = await api.get('/donations')
      setDonations(response.data.donations)
    } catch (error) {
      console.error('Failed to fetch donations:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateDonation = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/donations', {
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        description: formData.description || undefined
      })
      setShowCreateForm(false)
      setFormData({ amount: '', currency: 'USD', description: '' })
      fetchDonations()
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to create donation')
    }
  }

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
    <Layout title="Donor Dashboard">
      <div className="mb-6">
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          {showCreateForm ? 'Cancel' : 'Create Donation'}
        </button>
      </div>

      {showCreateForm && (
        <div className="mb-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Create New Donation</h2>
          <form onSubmit={handleCreateDonation} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Currency
              </label>
              <select
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description (optional)
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                rows={3}
              />
            </div>
            <button
              type="submit"
              className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
            >
              Submit Donation
            </button>
          </form>
        </div>
      )}

      <div className="space-y-6">
        {donations.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600">No donations yet. Create your first donation!</p>
          </div>
        ) : (
          donations.map((donation) => (
            <div key={donation.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold">
                    ${donation.amount} {donation.currency}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Status: <span className={`font-semibold ${
                      donation.status === 'APPROVED' ? 'text-green-600' :
                      donation.status === 'REJECTED' ? 'text-red-600' :
                      'text-yellow-600'
                    }`}>
                      {donation.status}
                    </span>
                  </p>
                  {donation.description && (
                    <p className="text-gray-700 mt-2">{donation.description}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    Created: {new Date(donation.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {donation.packages.length > 0 && (
                <div className="mt-4 border-t pt-4">
                  <h4 className="font-semibold mb-2">Packages ({donation.packages.length})</h4>
                  <div className="space-y-3">
                    {donation.packages.map((pkg) => (
                      <div key={pkg.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-medium">Package {pkg.id.slice(0, 8)}</p>
                            <p className="text-xs text-gray-600">Status: {pkg.status}</p>
                            {pkg.description && (
                              <p className="text-sm text-gray-700 mt-1">{pkg.description}</p>
                            )}
                          </div>
                          {pkg.deliveryProof && (
                            <div className="text-right">
                              <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                                Delivered
                              </span>
                            </div>
                          )}
                        </div>
                        
                        {pkg.deliveryProof && (
                          <div className="mt-3 pt-3 border-t">
                            <p className="text-sm font-medium mb-2">Delivery Proof:</p>
                            <img
                              src={pkg.deliveryProof.photoUrl}
                              alt="Delivery proof"
                              className="w-full max-w-xs rounded-lg mb-2"
                            />
                            <p className="text-xs text-gray-600">
                              Location: {pkg.deliveryProof.latitude.toFixed(4)}, {pkg.deliveryProof.longitude.toFixed(4)}
                            </p>
                            <p className="text-xs text-gray-600">
                              Delivered: {new Date(pkg.deliveryProof.submittedAt).toLocaleString()}
                            </p>
                            {pkg.deliveryProof.notes && (
                              <p className="text-sm text-gray-700 mt-1">{pkg.deliveryProof.notes}</p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </Layout>
  )
}

