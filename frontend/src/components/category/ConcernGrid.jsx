import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../../utils/api'
import './CategoryGrid.css'

function ConcernGrid({ isOpen, onClose }) {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (isOpen) {
      fetchCategories()
    }
  }, [isOpen])

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const response = await apiRequest('/api/products/filters')
      console.log('API response from /api/products/filters:', response)
      if (response && response.categories) {
        console.log('Categories from API:', response.categories)
        
        // Filter to only show the 3 categories we want
        const allowedCategories = ['Pain Relief', 'Cold & Cough', 'Diabetes Care']
        const filteredCategories = response.categories.filter(category => 
          allowedCategories.includes(category.name)
        )
        
        console.log('Filtered categories:', filteredCategories)
        setCategories(filteredCategories)
      } else {
        // Fallback categories if API doesn't return data
        const fallbackCategories = [
          { id: 1, name: 'Pain Relief', slug: 'pain-relief' },
          { id: 4, name: 'Cold & Cough', slug: 'cold-cough' },
          { id: 5, name: 'Diabetes Care', slug: 'diabetes-care' }
        ]
        setCategories(fallbackCategories)
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error)
      setError('Failed to load categories')
      // Use fallback categories on error
      const fallbackCategories = [
        { id: 1, name: 'Pain Relief', slug: 'pain-relief' },
        { id: 4, name: 'Cold & Cough', slug: 'cold-cough' },
        { id: 5, name: 'Diabetes Care', slug: 'diabetes-care' }
      ]
      setCategories(fallbackCategories)
    } finally {
      setLoading(false)
    }
  }

  const handleCategoryClick = (category) => {
    console.log('Clicked category:', category)
    // Close popup
    onClose()
    // Use category ID like dosageForm uses enum values
    console.log('Category ID to navigate:', category.id)
    // Navigate to catalogue with category filter (using ID like dosageForm)
    navigate(`/catalogue?category=${category.id}`)
  }

  const getCategoryIcon = (categoryName) => {
    const icons = {
      'Pain Relief': '💊',
      'Cold & Cough': '🤧',
      'Diabetes Care': '🩸'
    }
    return icons[categoryName] || '💊'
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
          <h2>Shop by Concern</h2>
          <button className="category-modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        
        <div className="category-modal-content">
          {loading ? (
            <div className="category-loading">
              <div className="loading-spinner">⟳</div>
              <p>Loading categories...</p>
            </div>
          ) : error ? (
            <div className="category-error">
              <p>{error}</p>
              <button onClick={fetchCategories} className="retry-btn">Retry</button>
            </div>
          ) : (
            <div className="category-grid">
              {categories.map((category, index) => {
                console.log('Rendering category:', category)
                return (
                <div
                  key={category.id || index}
                  className="category-card"
                  onClick={() => {
                    console.log('Clicked category:', category)
                    handleCategoryClick(category)
                  }}
                >
                  <div className="category-icon">
                    {getCategoryIcon(category.name)}
                  </div>
                  <div className="category-info">
                    <h3>{category.name}</h3>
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

export default ConcernGrid
