import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWishlist } from '../../contexts/WishlistContext'
import { useCart } from '../../contexts/CartContext'
import { useToast } from '../../contexts/ToastContext'
import './catalogue-page.css'

function WishlistPage() {
  const navigate = useNavigate()
  const { wishlistItems, removeFromWishlist } = useWishlist()
  const { addToCart } = useCart()
  const { success, error, info } = useToast()
  const [loading, setLoading] = useState(false)

  const handleRemoveFromWishlist = async (product) => {
    try {
      const result = await removeFromWishlist(product.id || product.sku)
      if (result.success) {
        success(`${product.name} removed from wishlist`)
      } else {
        error('Failed to remove from wishlist')
      }
    } catch (error) {
      console.error('Failed to remove from wishlist:', error)
      error('Failed to remove from wishlist')
    }
  }

  const handleAddToCart = async (product) => {
    try {
      const result = await addToCart(product, 1)
      if (result.success) {
        success(`${product.name} added to cart`)
      } else {
        if (result.isDuplicate) {
          info(`${product.name} is already in cart`)
        } else {
          error(result.error || 'Failed to add to cart')
        }
      }
    } catch (error) {
      console.error('Failed to add to cart:', error)
      error('Failed to add to cart')
    }
  }

  if (loading) {
    return (
      <div className="catalogue-page">
        <div className="loading-spinner">Loading wishlist...</div>
      </div>
    )
  }

  return (
    <div className="catalogue-page">
      <div className="catalogue-header">
        <h2>My Wishlist ({wishlistItems.length} items)</h2>
      </div>
      
      {wishlistItems.length === 0 ? (
        <div className="no-products">
          <h3>Your wishlist is empty</h3>
          <p>Add products to your wishlist to see them here</p>
          <button onClick={() => navigate('/catalogue')}>
            Browse Products
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {wishlistItems.map(product => (
            <div key={product.id} className="product-card">
              <div className="product-image-container">
                {product.imageUrl ? (
                  <img 
                    src={product.imageUrl} 
                    alt={product.altText || product.name}
                    className="product-image"
                  />
                ) : (
                  <div className="product-image-placeholder">
                    <div className="placeholder-icon">💊</div>
                    <span>No Image</span>
                  </div>
                )}
                <button 
                  className="wishlist-btn active"
                  onClick={() => handleRemoveFromWishlist(product)}
                  title="Remove from Wishlist"
                >
                  <span className="heart-icon">❤️</span>
                </button>
              </div>
              
              <div className="product-info">
                <div className="product-header">
                  <h3 className="product-name">{product.name}</h3>
                </div>
                
                <div className="product-pricing">
                  <div className="price-row">
                    <span className="current-price">${product.price}</span>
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
                    className="action-btn view-details"
                    onClick={() => navigate(`/products/${product.id}`)}
                  >
                    Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default WishlistPage
