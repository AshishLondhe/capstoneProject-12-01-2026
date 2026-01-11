import { createContext, useContext, useState, useEffect } from 'react'

const WishlistContext = createContext()

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState([])
  const [wishlistCount, setWishlistCount] = useState(0)

  useEffect(() => {
    fetchWishlistItems()
  }, [])

  const fetchWishlistItems = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setWishlistItems([])
        setWishlistCount(0)
        return
      }

      // For now, use localStorage as fallback
      const savedWishlist = localStorage.getItem('wishlist')
      if (savedWishlist) {
        const items = JSON.parse(savedWishlist)
        setWishlistItems(items)
        setWishlistCount(items.length)
      }
    } catch (error) {
      console.error('Failed to fetch wishlist items:', error)
      setWishlistItems([])
      setWishlistCount(0)
    }
  }

  const addToWishlist = async (product) => {
    try {
      // Check if product is already in wishlist
      const existingItem = wishlistItems.find(item => 
        item.id === product.id || 
        item.sku === product.sku ||
        item.productId === (product.id || product.sku)
      )
      
      if (existingItem) {
        return { 
          success: false, 
          error: 'Product is already in wishlist',
          isDuplicate: true 
        }
      }

      const wishlistItem = {
        id: product.id || product.sku || `product_${Date.now()}`,
        productId: product.id || product.sku,
        name: product.name,
        price: product.currentPrice || product.mrp,
        imageUrl: product.imageUrl,
        brand: product.brand,
        inStock: product.inStock,
        addedAt: new Date().toISOString()
      }
      
      // Update local state
      const newWishlistItems = [...wishlistItems, wishlistItem]
      setWishlistItems(newWishlistItems)
      setWishlistCount(newWishlistItems.length)
      
      // Save to localStorage
      localStorage.setItem('wishlist', JSON.stringify(newWishlistItems))
      
      return { success: true }
    } catch (error) {
      console.error('Failed to add to wishlist:', error)
      return { success: false, error: error.message }
    }
  }

  const removeFromWishlist = async (productId) => {
    try {
      const newWishlistItems = wishlistItems.filter(item => 
        item.id !== productId && 
        item.sku !== productId &&
        item.productId !== productId
      )
      
      setWishlistItems(newWishlistItems)
      setWishlistCount(newWishlistItems.length)
      
      // Update localStorage
      localStorage.setItem('wishlist', JSON.stringify(newWishlistItems))
      
      return { success: true }
    } catch (error) {
      console.error('Failed to remove from wishlist:', error)
      return { success: false, error: error.message }
    }
  }

  const isInWishlist = (product) => {
    if (!product) return false
    const productId = product.id || product.sku
    if (!productId) return false
    return wishlistItems.some(item => 
      item.id === productId || 
      item.sku === productId ||
      item.productId === productId
    )
  }

  const clearWishlist = async () => {
    try {
      setWishlistItems([])
      setWishlistCount(0)
      localStorage.removeItem('wishlist')
      return { success: true }
    } catch (error) {
      console.error('Failed to clear wishlist:', error)
      return { success: false, error: error.message }
    }
  }

  return (
    <WishlistContext.Provider value={{
      wishlistItems,
      wishlistCount,
      addToWishlist,
      removeFromWishlist,
      isInWishlist,
      clearWishlist,
      fetchWishlistItems
    }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider')
  }
  return context
}
