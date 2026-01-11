import { createContext, useContext, useState, useEffect } from 'react'

const PrescriptionContext = createContext()

export function PrescriptionProvider({ children }) {
  const [prescriptions, setPrescriptions] = useState([])
  const [prescriptionsCount, setPrescriptionsCount] = useState(0)
  const [prescriptionFile, setPrescriptionFile] = useState(null)
  const [prescriptionData, setPrescriptionData] = useState(null)

  useEffect(() => {
    fetchPrescriptions()
    // Load prescription from localStorage on app start
    const savedPrescription = localStorage.getItem('userPrescription')
    if (savedPrescription) {
      try {
        const prescription = JSON.parse(savedPrescription)
        setPrescriptionData(prescription)
      } catch (error) {
        console.error('Failed to parse saved prescription:', error)
        localStorage.removeItem('userPrescription')
      }
    }
  }, [])

  const fetchPrescriptions = async () => {
    try {
      // Try to fetch from API first
      const token = localStorage.getItem('token')
      if (token) {
        // In a real app, this would be an API call
        // const response = await apiRequest('/api/prescriptions')
        // setPrescriptions(response.prescriptions || [])
        // setPrescriptionsCount(response.count || 0)
      }

      // Check localStorage first
      const savedPrescriptions = localStorage.getItem('userPrescriptions')
      if (savedPrescriptions) {
        const prescriptionsData = JSON.parse(savedPrescriptions)
        // Handle both single prescription and array of prescriptions
        const prescriptionsArray = Array.isArray(prescriptionsData) ? prescriptionsData : [prescriptionsData]
        setPrescriptions(prescriptionsArray)
        setPrescriptionsCount(prescriptionsArray.length)
      } else {
        // Only load demo data if no data exists
        const demoPrescriptions = [
          {
            id: 'RX_001',
            fileName: 'prescription_001.pdf',
            fileSize: 1024000,
            fileType: 'application/pdf',
            uploadedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            doctorName: 'Dr. Smith',
            patientName: 'John Doe'
          },
          {
            id: 'RX_002',
            fileName: 'prescription_002.jpg',
            fileSize: 2048000,
            fileType: 'image/jpeg',
            uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            doctorName: 'Dr. Johnson',
            patientName: 'John Doe'
          },
          {
            id: 'RX_003',
            fileName: 'prescription_003.pdf',
            fileSize: 512000,
            fileType: 'application/pdf',
            uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            doctorName: 'Dr. Williams',
            patientName: 'John Doe'
          },
          {
            id: 'RX_004',
            fileName: 'prescription_004.png',
            fileSize: 1536000,
            fileType: 'image/png',
            uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            doctorName: 'Dr. Brown',
            patientName: 'John Doe'
          }
        ]
        setPrescriptions(demoPrescriptions)
        setPrescriptionsCount(demoPrescriptions.length)
        localStorage.setItem('userPrescriptions', JSON.stringify(demoPrescriptions))
      }
    } catch (error) {
      console.error('Failed to fetch prescriptions:', error)
      setPrescriptions([])
      setPrescriptionsCount(0)
    }
  }

  const uploadPrescription = async (file) => {
    try {
      const prescription = {
        id: `RX_${Date.now()}`,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        uploadedAt: new Date().toISOString(),
        fileData: file // In a real app, this would be uploaded to server
      }

      // Add to prescriptions array
      const newPrescriptions = [...prescriptions, prescription]
      setPrescriptions(newPrescriptions)
      setPrescriptionsCount(newPrescriptions.length)

      // Save to localStorage
      localStorage.setItem('userPrescriptions', JSON.stringify(newPrescriptions))

      // Also save single prescription for backward compatibility
      localStorage.setItem('userPrescription', JSON.stringify(prescription))

      const prescriptionInfo = {
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date().toISOString(),
        file: file // Store the actual file object
      }
      
      setPrescriptionFile(file)
      setPrescriptionData(prescriptionInfo)
      
      // Save to localStorage for persistence
      localStorage.setItem('userPrescription', JSON.stringify({
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: prescriptionInfo.uploadedAt
      }))

      return { success: true, prescription }
    } catch (error) {
      console.error('Failed to upload prescription:', error)
      return { success: false, error: error.message }
    }
  }

  const clearPrescription = async (prescriptionId = null) => {
    try {
      let newPrescriptions
      
      if (prescriptionId) {
        // Remove specific prescription
        newPrescriptions = prescriptions.filter(p => p.id !== prescriptionId)
      } else {
        // Clear all prescriptions
        newPrescriptions = []
      }

      // Update state first
      setPrescriptions(newPrescriptions)
      setPrescriptionsCount(newPrescriptions.length)

      // Update localStorage
      if (newPrescriptions.length > 0) {
        localStorage.setItem('userPrescriptions', JSON.stringify(newPrescriptions))
        // Update single prescription for backward compatibility
        localStorage.setItem('userPrescription', JSON.stringify(newPrescriptions[0]))
      } else {
        // Remove all prescription data
        localStorage.removeItem('userPrescriptions')
        localStorage.removeItem('userPrescription')
      }

      // Only clear these if clearing all prescriptions
      if (!prescriptionId) {
        setPrescriptionFile(null)
        setPrescriptionData(null)
      }

      return { success: true }
    } catch (error) {
      console.error('Failed to clear prescription:', error)
      return { success: false, error: error.message }
    }
  }

  const hasValidPrescription = () => {
    return prescriptions.length > 0
  }

  const getPrescriptionInfo = () => {
    return prescriptions.length > 0 ? prescriptions[0] : null
  }

  const getAllPrescriptions = () => {
    return prescriptions
  }

  return (
    <PrescriptionContext.Provider value={{
      prescriptions,
      prescriptionsCount,
      prescriptionFile,
      prescriptionData,
      uploadPrescription,
      clearPrescription,
      hasValidPrescription,
      getPrescriptionInfo,
      getAllPrescriptions,
      fetchPrescriptions
    }}>
      {children}
    </PrescriptionContext.Provider>
  )
}

export function usePrescription() {
  const context = useContext(PrescriptionContext)
  if (!context) {
    throw new Error('usePrescription must be used within a PrescriptionProvider')
  }
  return context
}
