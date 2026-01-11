import { createContext, useContext, useState, useEffect } from 'react'
import { apiRequest } from '../utils/api'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [cartCount, setCartCount] = useState(0)
  const [cartItems, setCartItems] = useState([])

  useEffect(() => {
    fetchCartCount()
  }, [])

  const fetchCartCount = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setCartCount(0)
        return
      }

      const response = await apiRequest('/api/cart/items')
      const items = response.items || []
      setCartItems(items)
      
      // Calculate total quantity of all items
      const totalCount = items.reduce((sum, item) => sum + (item.quantity || 0), 0)
      setCartCount(totalCount)
    } catch (error) {
      console.error('Failed to fetch cart count:', error)
      setCartCount(0)
    }
  }

  const addToCart = async (product, quantity = 1) => {
    try {
      // Check if product is already in cart
      const existingItem = cartItems.find(item => 
        item.productId === (product.id || product.sku) || 
        item.product?.id === product.id || 
        item.product?.sku === product.sku
      )
      
      if (existingItem) {
        return { 
          success: false, 
          error: 'Product is already in cart',
          isDuplicate: true 
        }
      }

      const cartItem = {
        productId: product.id || product.sku,
        quantity: quantity,
        unitPrice: product.currentPrice || product.mrp
      }
      
      await apiRequest('/api/cart/items', {
        method: 'POST',
        body: JSON.stringify(cartItem)
      })
      
      // Update cart count
      setCartCount(prev => prev + quantity)
      
      // Refresh cart items
      await fetchCartCount()
      
      return { success: true }
    } catch (error) {
      console.error('Failed to add to cart:', error)
      
      // Check if error indicates duplicate item
      if (error.message && error.message.includes('already exists')) {
        return { 
          success: false, 
          error: 'Product is already in cart',
          isDuplicate: true 
        }
      }
      
      return { success: false, error: error.message }
    }
  }

  const removeFromCart = async (itemId, quantity = 1) => {
    try {
      // Find the item in current cart to get its quantity
      const itemToRemove = cartItems.find(item => item.id === itemId)
      const actualQuantity = itemToRemove ? itemToRemove.quantity : quantity
      
      await apiRequest(`/api/cart/items/${itemId}`, {
        method: 'DELETE'
      })
      
      // Update cart count instantly
      setCartCount(prev => Math.max(0, prev - actualQuantity))
      
      // Remove item from local state
      setCartItems(prev => prev.filter(item => item.id !== itemId))
      
      return { success: true }
    } catch (error) {
      console.error('Failed to remove from cart:', error)
      return { success: false, error: error.message }
    }
  }

  const updateQuantity = async (itemId, newQuantity) => {
    try {
      // Find the item to get its current quantity
      const itemToUpdate = cartItems.find(item => item.id === itemId)
      const oldQuantity = itemToUpdate ? itemToUpdate.quantity : 0
      
      await apiRequest(`/api/cart/items/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity: newQuantity })
      })
      
      // Update cart count instantly
      const quantityDifference = newQuantity - oldQuantity
      setCartCount(prev => Math.max(0, prev + quantityDifference))
      
      // Update item in local state
      setCartItems(prev => prev.map(item => 
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      ))
      
      return { success: true }
    } catch (error) {
      console.error('Failed to update quantity:', error)
      return { success: false, error: error.message }
    }
  }

  const clearCart = async () => {
    try {
      await apiRequest('/api/cart/clear', {
        method: 'DELETE'
      })
      
      setCartCount(0)
      setCartItems([])
      
      return { success: true }
    } catch (error) {
      console.error('Failed to clear cart:', error)
      return { success: false, error: error.message }
    }
  }

  return (
    <CartContext.Provider value={{
      cartCount,
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      fetchCartCount
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
