import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../../utils/api'
import './CategoryGrid.css'

function CategoryGrid({ isOpen, onClose }) {
  const [dosageForms, setDosageForms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (isOpen) {
      fetchDosageForms()
    }
  }, [isOpen])

  const fetchDosageForms = async () => {
    try {
      setLoading(true)
      const response = await apiRequest('/api/products/filters')
      if (response && response.dosageForms) {
        setDosageForms(response.dosageForms)
      } else {
        // Fallback dosage forms if API doesn't return data
        const fallbackDosageForms = [
          { name: 'TABLET', displayName: 'Tablets' },
          { name: 'CAPSULE', displayName: 'Capsules' },
          { name: 'SYRUP', displayName: 'Syrups' },
          { name: 'INJECTION', displayName: 'Injections' },
          { name: 'CREAM', displayName: 'Creams' },
          { name: 'OINTMENT', displayName: 'Ointments' },
          { name: 'DROPS', displayName: 'Drops' },
          { name: 'SPRAY', displayName: 'Sprays' }
        ]
        setDosageForms(fallbackDosageForms)
      }
    } catch (error) {
      console.error('Failed to fetch dosage forms:', error)
      setError('Failed to load dosage forms')
      // Use fallback dosage forms on error
      const fallbackDosageForms = [
        { name: 'TABLET', displayName: 'Tablets' },
        { name: 'CAPSULE', displayName: 'Capsules' },
        { name: 'SYRUP', displayName: 'Syrups' },
        { name: 'INJECTION', displayName: 'Injections' },
        { name: 'CREAM', displayName: 'Creams' },
        { name: 'OINTMENT', displayName: 'Ointments' }
      ]
      setDosageForms(fallbackDosageForms)
    } finally {
      setLoading(false)
    }
  }

  const handleDosageFormClick = (dosageForm) => {
    console.log('Clicked dosage form:', dosageForm)
    // Close popup
    onClose()
    // Handle both object and string formats
    const dosageFormName = typeof dosageForm === 'string' ? dosageForm : dosageForm.name
    console.log('Dosage form name to navigate:', dosageFormName)
    // Navigate to catalogue with dosage form filter
    navigate(`/catalogue?dosageForm=${dosageFormName}`)
  }

  const getDosageFormIcon = (dosageFormName) => {
    const icons = {
      'TABLET': '💊',
      'CAPSULE': '🧪',
      'SYRUP': '🥤',
      'INJECTION': '💉',
      'CREAM': '🧴',
      'OINTMENT': '🧴',
      'DROPS': '💧',
      'SPRAY': '💨',
      'Tablets': '💊',
      'Capsules': '🧪',
      'Syrups': '🥤',
      'Injections': '💉',
      'Creams': '🧴',
      'Ointments': '🧴',
      'Drops': '💧',
      'Sprays': '💨'
    }
    return icons[dosageFormName] || '💊'
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  if (!isOpen) {
    return null
  }

  return (
    <div className="category-modal-overlay" onClick={handleOverlayClick}>
      <div className="category-modal">
        <div className="category-modal-header">
          <h2>Shop by Categories</h2>
          <button className="category-modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        
        <div className="category-modal-content">
          {loading ? (
            <div className="category-loading">
              <div className="loading-spinner">⟳</div>
              <p>Loading dosage forms...</p>
            </div>
          ) : error ? (
            <div className="category-error">
              <p>{error}</p>
              <button onClick={fetchDosageForms} className="retry-btn">Retry</button>
            </div>
          ) : (
            <div className="category-grid">
              {dosageForms.map((dosageForm, index) => {
                console.log('Rendering dosage form:', dosageForm)
                const dosageFormName = typeof dosageForm === 'string' ? dosageForm : dosageForm.name
                const dosageFormDisplayName = typeof dosageForm === 'string' ? dosageForm : (dosageForm.displayName || dosageForm.name)
                return (
                <div
                  key={dosageFormName || index}
                  className="category-card"
                  onClick={() => {
                    console.log('Clicked dosage form:', dosageForm)
                    handleDosageFormClick(dosageForm)
                  }}
                >
                  <div className="category-icon">
                    {getDosageFormIcon(dosageFormName)}
                  </div>
                  <div className="category-info">
                    <h3>{dosageFormDisplayName}</h3>
                    <p>Shop Now</p>
                  </div>
                  <div className="category-arrow">›</div>
                </div>
              )})}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CategoryGrid
