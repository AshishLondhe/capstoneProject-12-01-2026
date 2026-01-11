import { useState, useEffect } from 'react'
import { usePrescription } from '../../contexts/PrescriptionContext'
import PrescriptionDisplay from '../prescription/PrescriptionDisplay'

function PrescriptionManagementPage() {
  const { prescriptions, prescriptionsCount, clearPrescription } = usePrescription()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadPrescriptions = async () => {
      try {
        setLoading(true)
        // The context already handles data loading, so we just need to set loading state
        setTimeout(() => setLoading(false), 500) // Small delay to show loading state
      } catch (error) {
        console.error('Failed to load prescriptions:', error)
      } finally {
        setLoading(false)
      }
    }

    loadPrescriptions()
  }, []) // Empty dependency array to prevent infinite loop

  const handleDeletePrescription = async (prescriptionId) => {
    if (confirm('Are you sure you want to delete this prescription?')) {
      try {
        const result = await clearPrescription(prescriptionId)
        if (result.success) {
          // The context will automatically update the state and count
          console.log('Prescription deleted successfully')
        } else {
          alert('Failed to delete prescription. Please try again.')
        }
      } catch (error) {
        console.error('Failed to delete prescription:', error)
        alert('Failed to delete prescription. Please try again.')
      }
    }
  }

  if (loading) {
    return (
      <div className="prescription-management-page">
        <h2>Manage Prescription</h2>
        <div className="loading-spinner">Loading prescriptions...</div>
      </div>
    )
  }

  return (
    <div className="prescription-management-page">
      <h2>Manage Prescription</h2>
      {/* <p>Welcome back, John. Here are your saved prescriptions.</p> */}

      <div className="prescriptions-list">
        {prescriptions.length > 0 ? (
          prescriptions.map((rx) => (
            <div key={rx.id} className="prescription-card">
              <PrescriptionDisplay 
                prescriptionData={rx} 
                onDelete={() => handleDeletePrescription(rx.id)}
              />
            </div>
          ))
        ) : (
          <div className="no-prescriptions">
            <p>No prescriptions saved yet.</p>
            <p>Upload prescriptions for drug which required prescription</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default PrescriptionManagementPage
