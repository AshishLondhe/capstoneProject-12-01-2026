import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { apiRequest } from '../../utils/api'
import { getFilterOptions, searchProducts } from '../../services/productService'
import { useToast } from '../../contexts/ToastContext'
import { useWishlist } from '../../contexts/WishlistContext'
import { useCart } from '../../contexts/CartContext'
import SearchBar from '../search/SearchBar'
import SortDropdown from '../sort/SortDropdown'
import FilterPanel from '../filters/FilterPanel'
import './EnhancedCataloguePage.css'

function EnhancedCataloguePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { addToCart } = useCart()
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist()
  const { success, error, info } = useToast()
  const [showFilters, setShowFilters] = useState(false)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterOptions, setFilterOptions] = useState({
    categories: [],
    brands: [],
    dosageForms: []
  })
  const [pagination, setPagination] = useState({
    currentPage: 0,
    totalPages: 0,
    totalResults: 0,
    pageSize: 20
  })
  
  const [filters, setFilters] = useState({
    categories: [],
    brands: [],
    priceRange: '',
    prescriptionRequired: null,
    dosageForm: null
  })
  
  const [sort, setSort] = useState({
    sort: 'name',
    order: 'asc'
  })
  
  const [message, setMessage] = useState('')

  // Load initial data and handle search/filter/sort changes
  useEffect(() => {
    fetchFilterOptions()
    initializeFromURL()
  }, [])

  // Re-initialize when URL parameters change
  useEffect(() => {
    // Add small delay to prevent race conditions
    const timeoutId = setTimeout(() => {
      initializeFromURL()
    }, 100)
    
    return () => clearTimeout(timeoutId)
  }, [searchParams])

  // Initialize search query and filters from URL parameters
  const initializeFromURL = () => {
    const categoryParam = searchParams.get('category')
    const queryParam = searchParams.get('q')
    const dosageFormParam = searchParams.get('dosageForm')
    
    console.log('=== initializeFromURL ===')
    console.log('categoryParam:', categoryParam)
    console.log('dosageFormParam:', dosageFormParam)
    console.log('queryParam:', queryParam)
    
    // Only update filters if they're different to prevent race conditions
    if (categoryParam && (!filters.categories.includes(categoryParam) || filters.categories.length !== 1)) {
      console.log('Setting category filter from URL parameter')
      setFilters(prev => ({
        ...prev,
        categories: [categoryParam]
      }))
    }
    
    if (dosageFormParam && filters.dosageForm !== dosageFormParam) {
      console.log('Setting dosageForm from URL parameter')
      setFilters(prev => ({
        ...prev,
        dosageForm: dosageFormParam
      }))
    }
    
    if (queryParam && searchQuery !== queryParam) {
      console.log('Setting search query from URL parameter')
      setSearchQuery(queryParam)
    }
  }

  useEffect(() => {
    performSearch()
  }, [searchQuery, filters, sort, pagination.currentPage])

  const fetchFilterOptions = async () => {
    try {
      const options = await getFilterOptions()
      setFilterOptions(options || { categories: [], brands: [], dosageForms: [] })
    } catch (error) {
      console.error('Failed to fetch filter options:', error)
      setFilterOptions({ categories: [], brands: [], dosageForms: [] })
    }
  }

  const performSearch = async (page = 0) => {
    try {
      setLoading(true)
      
      console.log('=== performSearch Called ===')
      console.log('searchQuery:', searchQuery)
      console.log('filters:', filters)
      console.log('sort:', sort)
      console.log('page:', page)
      
      const searchParams = {
        query: searchQuery,
        page: page,
        size: pagination.pageSize,
        sort: sort.sort,
        order: sort.order
      }
      
      console.log('=== Search Parameters ===')
      console.log('searchQuery:', searchQuery)
      console.log('filters:', filters)
      console.log('sort:', sort)
      console.log('page:', page)
      
      // Add filters
      if (filters.categories.length > 0) {
        // For now, send as comma-separated IDs - backend will need to handle this
        searchParams.category = filters.categories.join(',')
        console.log('category filter:', searchParams.category)
      }
      
      if (filters.brands.length > 0) {
        // For now, send as comma-separated IDs - backend will need to handle this
        searchParams.brand = filters.brands.join(',')
        console.log('brand filter:', searchParams.brand)
      }
      
      if (filters.prescriptionRequired !== null && filters.prescriptionRequired !== undefined) {
        searchParams.prescriptionRequired = filters.prescriptionRequired
        console.log('prescription filter:', searchParams.prescriptionRequired)
      }
      
      if (filters.priceRange) {
        const [min, max] = filters.priceRange.split('-').map(p => p.replace('+', ''))
        if (min && min !== '0') searchParams.minPrice = parseFloat(min)
        if (max) searchParams.maxPrice = parseFloat(max)
        console.log('price filter:', { minPrice: searchParams.minPrice, maxPrice: searchParams.maxPrice })
      }
      
      if (filters.dosageForm) {
        searchParams.dosageForm = filters.dosageForm
        console.log('dosage form filter:', searchParams.dosageForm)
      }
      
      console.log('Final searchParams:', searchParams)
      console.log('searchParams keys:', Object.keys(searchParams))
      console.log('searchParams.category:', searchParams.category)
      
      const response = await searchProducts(searchParams)
      console.log('API response:', response)
      
      // Apply dosage form filtering on frontend if needed
      let filteredProducts = response.products || []
      console.log('Products from API:', filteredProducts.length)
      
      // Apply category filtering on frontend if needed
      if (filters.categories.length > 0) {
        filteredProducts = filteredProducts.filter(product => 
          filters.categories.includes(product.categoryId?.toString())
        )
        console.log('Frontend category filter applied:', filters.categories, 'Products after filter:', filteredProducts.length)
      }
      
      if (filters.dosageForm) {
        filteredProducts = filteredProducts.filter(product => 
          product.dosageForm === filters.dosageForm
        )
        console.log('Frontend dosage form filter applied:', filters.dosageForm, 'Products after filter:', filteredProducts.length)
      }
      
      console.log('Setting products:', filteredProducts.length)
      setProducts(filteredProducts)
      
      // Update pagination to reflect actual filtered results
      const actualTotalResults = filteredProducts.length
      const actualTotalPages = Math.ceil(actualTotalResults / (response.pageSize || 20))
      
      setPagination({
        currentPage: response.currentPage || 0,
        totalPages: actualTotalPages,
        totalResults: actualTotalResults,
        pageSize: response.pageSize || 20
      })
      
    } catch (error) {
      console.error('Failed to search products:', error)
      showMessage('Failed to load products', 'error')
      setProducts([])
      setPagination({
        currentPage: 0,
        totalPages: 0,
        totalResults: 0,
        pageSize: 20
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (query) => {
    setSearchQuery(query)
    setPagination(prev => ({ ...prev, currentPage: 0 }))
    
    // Update URL parameters
    const newSearchParams = new URLSearchParams(searchParams)
    if (query.trim()) {
      newSearchParams.set('q', query)
    } else {
      newSearchParams.delete('q')
    }
    
    // Keep category parameter if it exists
    const currentCategory = searchParams.get('category')
    if (currentCategory) {
      newSearchParams.set('category', currentCategory)
    }
    
    navigate(`/catalogue?${newSearchParams.toString()}`, { replace: true })
  }

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters)
    setPagination(prev => ({ ...prev, currentPage: 0 }))
    
    // Update URL parameters
    const newSearchParams = new URLSearchParams(searchParams)
    
    // Update category parameter
    if (newFilters.categories.length > 0) {
      newSearchParams.set('category', newFilters.categories[0])
    } else {
      newSearchParams.delete('category')
    }
    
    // Keep search parameter if it exists
    const currentQuery = searchParams.get('q')
    if (currentQuery) {
      newSearchParams.set('q', currentQuery)
    }
    
    navigate(`/catalogue?${newSearchParams.toString()}`, { replace: true })
  }

  const handleSortChange = (newSort) => {
    setSort(newSort)
    setPagination(prev => ({ ...prev, currentPage: 0 }))
  }

  const handleClearFilters = () => {
    setFilters({
      categories: [],
      brands: [],
      priceRange: '',
      prescriptionRequired: null,
      dosageForms: []
    })
    setPagination(prev => ({ ...prev, currentPage: 0 }))
    
    // Update URL parameters - remove category but keep search
    const newSearchParams = new URLSearchParams(searchParams)
    newSearchParams.delete('category')
    
    const currentQuery = searchParams.get('q')
    if (currentQuery) {
      newSearchParams.set('q', currentQuery)
    }
    
    navigate(`/catalogue?${newSearchParams.toString()}`, { replace: true })
  }

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }))
  }

  const handleAddToCart = async (product) => {
    try {
      const result = await addToCart(product, 1)
      
      if (result.success) {
        showMessage(`${product.name} added to cart`, 'success')
      } else {
        if (result.isDuplicate) {
          // Show duplicate item popup
          showMessage(`${product.name} is already in cart`, 'info')
        } else {
          showMessage(result.error || 'Failed to add to cart', 'error')
        }
      }
    } catch (error) {
      console.error('Failed to add to cart:', error)
      showMessage('Failed to add to cart', 'error')
    }
  }

  const handleViewDetails = (product) => {
    navigate(`/products/${product.id}`)
  }

  const handleAddToWishlist = async (product, e) => {
    e?.stopPropagation()
    console.log('=== CATALOGUE WISHLIST DEBUG ===')
    console.log('Product:', product)
    console.log('Is in wishlist:', isInWishlist(product))
    
    try {
      if (isInWishlist(product)) {
        console.log('Removing from wishlist...')
        // Remove from wishlist
        const result = await removeFromWishlist(product.id || product.sku)
        console.log('Remove result:', result)
        if (result.success) {
          error('Removed from wishlist')
        } else {
          error(result.error || 'Failed to remove from wishlist')
        }
      } else {
        console.log('Adding to wishlist...')
        // Add to wishlist
        const result = await addToWishlist(product)
        console.log('Add result:', result)
        if (result.success) {
          success('Added to wishlist')
        } else if (!result.isDuplicate) {
          error(result.error || 'Failed to add to wishlist')
        }
      }
    } catch (error) {
      console.error('Wishlist error:', error)
      error('Failed to update wishlist')
    }
  }

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(''), 3000)
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price)
  }

  const getActiveFiltersCount = () => {
    let count = 0
    if (filters.categories.length) count++
    if (filters.brands.length) count++
    if (filters.priceRange) count++
    if (filters.prescriptionRequired !== null && filters.prescriptionRequired !== undefined) count++
    if (filters.dosageForm) count++
    return count
  }

  return (
    <div className="enhanced-catalogue-page">
      {/* Message Display */}
      {message && (
        <div className="message-display">
          <div className={`message ${message.type || 'success'}`}>
            {message.text || message}
            <button className="message-close" onClick={() => setMessage('')}>×</button>
          </div>
        </div>
      )}
      
      <div className="catalogue-header">
        <div className="header-content">
          <h2>Medicine Catalogue</h2>
          <div className="catalogue-stats">
            <span className="product-count">
              {pagination.totalResults} {pagination.totalResults === 1 ? 'product' : 'products'}
            </span>
            {getActiveFiltersCount() > 0 && (
              <span className="filter-count">
                {getActiveFiltersCount()} {getActiveFiltersCount() === 1 ? 'filter' : 'filters'} active
              </span>
            )}
          </div>
        </div>
        
        <div className="header-controls">
          <button 
            className="filter-toggle-btn"
            onClick={() => setShowFilters(!showFilters)}
          >
            <span className="filter-icon">☰</span>
            Filters
            {getActiveFiltersCount() > 0 && (
              <span className="filter-indicator">{getActiveFiltersCount()}</span>
            )}
          </button>
        </div>
      </div>

      <div className="search-sort-section">
        <div className="search-container">
          <SearchBar onSearch={handleSearch} />
        </div>
        
        <div className="sort-container">
          <SortDropdown value={sort} onChange={handleSortChange} />
        </div>
      </div>

      <div className="catalogue-wrapper">
        {/* Filter overlay for mobile */}
        {showFilters && <div className="filter-overlay" onClick={() => setShowFilters(false)}></div>}
        
        <aside className={`catalogue-filters ${showFilters ? 'open' : 'closed'}`}>
          <div className="filters-header">
            <h3>Filters</h3>
            <button className="close-filters-btn" onClick={() => setShowFilters(false)}>✕</button>
          </div>
          
          <FilterPanel
            filters={filters}
            onFiltersChange={handleFiltersChange}
            onClearFilters={handleClearFilters}
          />
        </aside>

        <div className="products-section">
          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <span>Loading products...</span>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {products.map(product => (
                  <div key={product.id} className="product-card">
                    <div className="product-image-container">
                      {product.imageUrl ? (
                        <img 
                          src={product.imageUrl} 
                          alt={product.name}
                          className="product-image"
                        />
                      ) : (
                        <div className="product-image-placeholder">
                          <div className="placeholder-icon">💊</div>
                          <span>No Image</span>
                        </div>
                      )}
                      {product.prescriptionRequired && (
                        <div className="prescription-badge">Rx</div>
                      )}
                      {!product.inStock && (
                        <div className="out-of-stock-overlay">
                          <span>Out of Stock</span>
                        </div>
                      )}
                    </div>

                    <div className="product-wishlist-top">
                      <button 
                        className={`wishlist-btn-top ${isInWishlist(product) ? 'in-wishlist' : ''}`}
                        onClick={(e) => handleAddToWishlist(product, e)}
                        title={isInWishlist(product) ? 'Already in Wishlist' : 'Add to Wishlist'}
                      >
                        <span className="heart-icon">{isInWishlist(product) ? '❤️' : '🤍'}</span>
                      </button>
                    </div>
                    
                    <div className="product-info">
                      <div className="product-header">
                        <div className="product-name-section">
                          <h3 className="product-name">{product.name}</h3>
                        </div>
                        <p className="product-strength">{product.strength}</p>
                      </div>
                      
                      <div className="product-details">
                        <p className="product-form">{product.dosageForm}</p>
                      </div>
                      
                      <div className="product-pricing">
                        <div className="price-row">
                          <span className="current-price">{formatPrice(product.mrp || product.currentPrice)}</span>
                        </div>
                      </div>
                      
                      <div className="product-stock">
                        <span className={`stock-status ${product.inStock ? 'in-stock' : 'out-of-stock'}`}>
                          {product.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </div>
                      
                      <div className="product-actions">
                        <button 
                          className={`action-btn add-to-cart ${!product.inStock ? 'disabled' : ''}`}
                          disabled={!product.inStock}
                          onClick={() => handleAddToCart(product)}
                        >
                          Add to Cart
                        </button>
                        <button 
                          className="action-btn view-details green-btn"
                          onClick={() => handleViewDetails(product)}
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {products.length === 0 && !loading && (
                <div className="no-products">
                  <div className="no-products-icon">🔍</div>
                  <h3>No products found</h3>
                  <p>Try adjusting your search terms or filters</p>
                  <button className="clear-search-btn" onClick={() => {
                    setSearchQuery('')
                    handleClearFilters()
                  }}>
                    Clear Search & Filters
                  </button>
                </div>
              )}

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="pagination-btn"
                    disabled={pagination.currentPage === 0}
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                  >
                    Previous
                  </button>
                  
                  <div className="pagination-info">
                    Page {pagination.currentPage + 1} of {pagination.totalPages}
                  </div>
                  
                  <button
                    className="pagination-btn"
                    disabled={pagination.currentPage === pagination.totalPages - 1}
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default EnhancedCataloguePage
