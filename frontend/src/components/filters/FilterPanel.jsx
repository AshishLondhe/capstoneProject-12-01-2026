import { useState, useEffect } from 'react'
import { getFilterOptions } from '../../services/productService'
import './FilterPanel.css'

function FilterPanel({ filters, onFiltersChange, onClearFilters }) {
  const [filterOptions, setFilterOptions] = useState({
    categories: [],
    brands: [],
    dosageForms: []
  })
  const [expandedSections, setExpandedSections] = useState({
    categories: true,
    brands: true,
    price: true,
    prescription: true,
    dosageForms: true
  })

  useEffect(() => {
    fetchFilterOptions()
  }, [])

  const fetchFilterOptions = async () => {
    try {
      const options = await getFilterOptions()
      setFilterOptions(options || { categories: [], brands: [], dosageForms: [] })
    } catch (error) {
      console.error('Failed to fetch filter options:', error)
    }
  }

  const handleFilterChange = (filterType, value) => {
    const newFilters = { ...filters }
    newFilters[filterType] = value
    onFiltersChange(newFilters)
  }

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  const clearAllFilters = () => {
    onClearFilters()
  }

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <button className="clear-all-filters-btn" onClick={clearAllFilters}>
          Clear All
        </button>
        <h3>Filters</h3>
      </div>

      {/* Categories Dropdown */}
      <div className={`filter-section ${expandedSections.categories ? 'expanded' : 'collapsed'}`}>
        <div className="filter-section-header" onClick={() => toggleSection('categories')}>
          <h4>Categories</h4>
          <span className="toggle-icon">{expandedSections.categories ? '−' : '+'}</span>
        </div>
        {expandedSections.categories && (
          <div className="filter-content">
            <select 
              className="filter-dropdown"
              value={filters.categories[0] || ''}
              onChange={(e) => handleFilterChange('categories', e.target.value ? [e.target.value] : [])}
            >
              <option value="">All Categories</option>
              {filterOptions.categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Brands Dropdown */}
      <div className={`filter-section ${expandedSections.brands ? 'expanded' : 'collapsed'}`}>
        <div className="filter-section-header" onClick={() => toggleSection('brands')}>
          <h4>Brands</h4>
          <span className="toggle-icon">{expandedSections.brands ? '−' : '+'}</span>
        </div>
        {expandedSections.brands && (
          <div className="filter-content">
            <select 
              className="filter-dropdown"
              value={filters.brands[0] || ''}
              onChange={(e) => handleFilterChange('brands', e.target.value ? [e.target.value] : [])}
            >
              <option value="">All Brands</option>
              {filterOptions.brands.map(brand => (
                <option key={brand.id} value={brand.id}>
                  {brand.name} ({brand.manufacturerName})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Price Range */}
      <div className={`filter-section ${expandedSections.price ? 'expanded' : 'collapsed'}`}>
        <div className="filter-section-header" onClick={() => toggleSection('price')}>
          <h4>Price Range</h4>
          <span className="toggle-icon">{expandedSections.price ? '−' : '+'}</span>
        </div>
        {expandedSections.price && (
          <div className="filter-content">
            <select 
              className="filter-dropdown"
              value={filters.priceRange || ''}
              onChange={(e) => handleFilterChange('priceRange', e.target.value)}
            >
              <option value="">All Prices</option>
              <option value="0-100">Under $100</option>
              <option value="100-500">$100 - $500</option>
              <option value="500-1000">$500 - $1000</option>
              <option value="1000+">Above $1000</option>
            </select>
          </div>
        )}
      </div>

      {/* Prescription Required */}
      <div className={`filter-section ${expandedSections.prescription ? 'expanded' : 'collapsed'}`}>
        <div className="filter-section-header" onClick={() => toggleSection('prescription')}>
          <h4>Prescription</h4>
          <span className="toggle-icon">{expandedSections.prescription ? '−' : '+'}</span>
        </div>
        {expandedSections.prescription && (
          <div className="filter-content">
            <select 
              className="filter-dropdown"
              value={filters.prescriptionRequired !== null && filters.prescriptionRequired !== undefined ? filters.prescriptionRequired.toString() : ''}
              onChange={(e) => handleFilterChange('prescriptionRequired', e.target.value === '' ? null : e.target.value === 'true')}
            >
              <option value="">All Products</option>
              <option value="false">Prescription Not Required </option>
              <option value="true">Prescription Required</option>
            </select>
          </div>
        )}
      </div>

      {/* Dosage Forms Dropdown */}
      <div className={`filter-section ${expandedSections.dosageForms ? 'expanded' : 'collapsed'}`}>
        <div className="filter-section-header" onClick={() => toggleSection('dosageForms')}>
          <h4>Dosage Form</h4>
          <span className="toggle-icon">{expandedSections.dosageForms ? '−' : '+'}</span>
        </div>
        {expandedSections.dosageForms && (
          <div className="filter-content">
            <select 
              className="filter-dropdown"
              value={filters.dosageForm || ''}
              onChange={(e) => handleFilterChange('dosageForm', e.target.value)}
            >
              <option value="">All Forms</option>
              {filterOptions.dosageForms.map(form => (
                <option key={form} value={form}>
                  {form.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  )
}

export default FilterPanel
