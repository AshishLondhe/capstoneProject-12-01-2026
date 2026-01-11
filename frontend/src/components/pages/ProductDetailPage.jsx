import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { apiRequest } from '../../utils/api'
import { useToast } from '../../contexts/ToastContext'
import { useCart } from '../../contexts/CartContext'
import { useWishlist } from '../../contexts/WishlistContext'
import './ProductDetailPage.css'

function ProductDetailPage() {
  const { sku, id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)
  const [relatedProducts, setRelatedProducts] = useState([])
  const { success, error: toastError, info } = useToast()
  const { addToCart } = useCart()
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist()

  useEffect(() => {
    console.log('ProductDetailPage - URL params:', { sku, id })
    if (id) {
      console.log('ProductDetailPage - Fetching details for ID:', id)
      fetchProductDetails(id)
      fetchRelatedProducts(id)
    } else if (sku) {
      console.log('ProductDetailPage - Fetching details for SKU:', sku)
      fetchProductDetails(sku)
      fetchRelatedProducts(sku)
    } else {
      console.log('ProductDetailPage - No ID or SKU provided')
      setLoading(false)
    }
  }, [sku, id])

  const fetchProductDetails = async (productId) => {
    try {
      setLoading(true)
      console.log('Fetching product details for ID:', productId)
      const response = await apiRequest(`/api/products/${productId}`)
      console.log('Product details response:', response)
      
      // Handle both single product and array of products
      if (response && Array.isArray(response)) {
        // If response is an array, find the product with matching ID
        const product = response.find(p => p.id === parseInt(productId))
        console.log('Found product in array:', product)
        setProduct(product)
      } else if (response && typeof response === 'object') {
        // If response is a single object
        console.log('Found single product object:', response)
        setProduct(response)
      } else {
        console.warn('Invalid product data received:', response)
        setProduct(null)
      }
      
      if (response && response.images && response.images.length > 0) {
        setActiveImage(0)
      }
    } catch (error) {
      console.error('Failed to fetch product details:', error)
      setLoading(false)
    } finally {
      setLoading(false)
    }
  }

  const handleSubscribe = async () => {
    try {
      // Create subscription for the current product
      const subscriptionData = {
        productId: product.id || product.sku,
        quantity: quantity,
        frequency: 'monthly', // Default frequency
        deliveryAddress: '', // User can update this later
        specialInstructions: '',
        nextDeliveryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Format as YYYY-MM-DD
        remainingDeliveries: 12 // Default 1 year subscription
      }
      
      const response = await apiRequest('/api/subscriptions', {
        method: 'POST',
        body: JSON.stringify(subscriptionData)
      })
      
      console.log('Subscription created:', response)
      success(`Subscription created for ${product.name}!`)
      
      // Navigate to subscriptions page to show the active subscription
      navigate('/subscriptions')
    } catch (error) {
      console.error('Failed to create subscription:', error)
      
      // Handle duplicate subscription error gracefully
      if (error.message.includes('Active subscription already exists for this product')) {
        success(`You already have an active subscription for ${product.name}! Check your subscriptions page to manage it.`)
        navigate('/subscriptions')
      } else {
        toastError('Failed to create subscription. Please try again.')
      }
    }
  }

  const fetchRelatedProducts = async (productSku) => {
    try {
      // For now, we'll skip related products since the search endpoint doesn't exist
      // In the future, this could be implemented with a proper search endpoint
      console.log('Related products feature not yet implemented - skipping');
      setRelatedProducts([]);
    } catch (error) {
      console.error('Failed to fetch related products:', error);
      setRelatedProducts([]);
    }
  }

  const handleAddToCart = async () => {
    if (!product || !product.inStock) return

    try {
      const result = await addToCart(product, quantity)
      
      if (result.success) {
        success(`${product.name} added to cart`)
      } else {
        if (result.isDuplicate) {
          // Show duplicate item popup
          info(`${product.name} is already in cart`)
        } else {
          toastError(result.error || 'Failed to add to cart')
        }
      }
    } catch (error) {
      console.error('Failed to add to cart:', error)
      toastError('Failed to add to cart')
    }
  }

  const handleAddToWishlist = async () => {
    if (!product) return

    try {
      if (isInWishlist(product)) {
        // Remove from wishlist
        const result = await removeFromWishlist(product.id || product.sku)
        if (result.success) {
          toastError('Removed from wishlist')
        } else {
          toastError(result.error || 'Failed to remove from wishlist')
        }
      } else {
        // Add to wishlist
        const result = await addToWishlist(product)
        if (result.success) {
          success(`${product.name} added to wishlist`)
        } else if (!result.isDuplicate) {
          toastError(result.error || 'Failed to add to wishlist')
        }
      }
    } catch (error) {
      console.error('Failed to update wishlist:', error)
      toastError('Failed to update wishlist')
    }
  }

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity >= 1 && newQuantity <= (product.totalStock || 10)) {
      setQuantity(newQuantity)
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price)
  }

  if (loading) {
    return (
      <div className="product-detail-page">
        <div className="loading-container">
          <div className="loading-spinner">Loading product details...</div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="product-detail-page">
        <div className="error-container">
          <h2>Product not found</h2>
          <button onClick={() => navigate('/catalogue')} className="back-btn">
            Back to Catalogue
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="product-detail-page">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <span onClick={() => navigate('/catalogue')}>Home</span>
        <span className="separator">/</span>
        <span onClick={() => navigate('/catalogue')}>Medicines</span>
        <span className="separator">/</span>
        <span className="current">{product.name}</span>
      </div>

      <div className="product-detail-container">
        {/* Product Images */}
        <div className="product-images-section">
          <div className="main-image">
            {product.imageUrl && (
              <img 
                src={product.imageUrl} 
                alt={product.name}
                className="product-main-image"
              />
            )}
          </div>
          
          {/* Check if there are multiple images */}
          {product.images && Array.isArray(product.images) && product.images.length > 1 && (
            <div className="image-thumbnails">
              {product.images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`${product.name} ${index + 1}`}
                  className={`thumbnail ${activeImage === index ? 'active' : ''}`}
                  onClick={() => setActiveImage(index)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Product Information */}
        <div className="product-info-section">
          <div className="product-header">
            <div className="product-name-section">
              <h1 className="product-title">{product.name}</h1>
              <button 
                className={`wishlist-btn-title ${isInWishlist(product) ? 'in-wishlist' : ''}`}
                onClick={handleAddToWishlist}
                title={isInWishlist(product) ? 'Already in Wishlist' : 'Add to Wishlist'}
              >
                <span className="heart-icon">{isInWishlist(product) ? '❤️' : '🤍'}</span>
              </button>
            </div>
            <div className="product-meta">
              {product.brand && <span className="brand">{product.brand}</span>}
            </div>
          </div>

          <div className="product-pricing">
            <div className="price-section">
              <span className="current-price">{formatPrice(product.mrp || product.currentPrice)}</span>
              {product.originalPrice && product.originalPrice > product.mrp && (
                <span className="original-price">{formatPrice(product.originalPrice)}</span>
              )}
              {product.discount && (
                <span className="discount-badge">{product.discount}% OFF</span>
              )}
            </div>
          </div>

          <div className="stock-info">
            <span className={`stock-status ${product.inStock ? 'in-stock' : 'out-of-stock'}`}>
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          {/* Product Description - Moved Above Quantity */}
          <div className="product-description">
            <h3>Product Description</h3>
            <p>{product.description || 'No description available for this product.'}</p>
            
            {product.features && product.features.length > 0 && (
              <div className="features">
                <h4>Key Features</h4>
                <ul>
                  {product.features.map((feature, index) => (
                    <li key={index}>{feature}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {/* Prescription Required Badge - Moved Here */}
            {product.prescriptionRequired && (
              <div className="prescription-required-badge">
                <div className="prescription-text">
                  <h4>Prescription Required</h4>
                  <p>This product requires a valid prescription from a licensed healthcare provider.</p>
                </div>
              </div>
            )}
          </div>

          {/* Action Section */}
          <div className="action-section">
            <div className="quantity-selector">
              <label>Quantity:</label>
              <div className="quantity-controls">
                <button 
                  className="quantity-btn"
                  onClick={() => handleQuantityChange(quantity - 1)}
                  disabled={quantity <= 1}
                >
                  -
                </button>
                <input 
                  type="number"
                  value={quantity}
                  onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                  min="1"
                  max={product.totalStock || 10}
                  className="quantity-input"
                />
                <button 
                  className="quantity-btn"
                  onClick={() => handleQuantityChange(quantity + 1)}
                  disabled={quantity >= (product.totalStock || 10)}
                >
                  +
                </button>
              </div>
            </div>

            <div className="action-buttons">
              <button 
                className={`add-to-cart-btn ${!product.inStock ? 'disabled' : ''}`}
                disabled={!product.inStock}
                onClick={handleAddToCart}
              >
                {product.inStock ? 'Add to Cart' : 'Out of Stock'}
              </button>
              
              <button 
                className="subscribe-btn"
                onClick={handleSubscribe}
              >
                Subscribe
              </button>
            </div>
          </div>

          {/* Product Badges */}
          <div className="product-badges">
            {product.isOrganic && (
              <div className="badge organic">Organic</div>
            )}
            {product.isVegetarian && (
              <div className="badge vegetarian">Vegetarian</div>
            )}
            {product.expiryDate && (
              <div className="expiry-info">
                Expires: {new Date(product.expiryDate).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="related-products-section">
          <h2>Related Products</h2>
          <div className="related-products-grid">
            {relatedProducts.map(relatedProduct => (
              <div key={relatedProduct.id} className="related-product-card">
                <div className="related-product-image">
                  {relatedProduct.imageUrl ? (
                    <img src={relatedProduct.imageUrl} alt={relatedProduct.name} />
                  ) : (
                    <div className="placeholder">💊</div>
                  )}
                </div>
                <div className="related-product-info">
                  <h4>{relatedProduct.name}</h4>
                  <p className="related-price">{formatPrice(relatedProduct.mrp)}</p>
                  <button 
                    onClick={() => {
                      if (relatedProduct.sku) {
                        navigate(`/products/${relatedProduct.sku}`)
                      }
                    }}
                    className="view-related-btn"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ProductDetailPage
