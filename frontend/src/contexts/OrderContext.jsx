import { createContext, useContext, useState, useEffect } from 'react'

const OrderContext = createContext()

export function OrderProvider({ children }) {
  const [ordersInTransit, setOrdersInTransit] = useState([])
  const [ordersInTransitCount, setOrdersInTransitCount] = useState(0)
  const [activeSubscriptions, setActiveSubscriptions] = useState([])
  const [activeSubscriptionsCount, setActiveSubscriptionsCount] = useState(0)

  useEffect(() => {
    fetchOrdersData()
    fetchSubscriptionsData()
  }, [])

  const fetchOrdersData = async () => {
    try {
      // Try to fetch from API first
      const token = localStorage.getItem('token')
      if (token) {
        // In a real app, this would be an API call
        // const response = await apiRequest('/api/orders?status=in-transit')
        // setOrdersInTransit(response.orders || [])
        // setOrdersInTransitCount(response.count || 0)
      }

      // Clear existing data and use demo data for consistent testing
      localStorage.removeItem('ordersInTransit')
      
      // Demo data
      const demoOrders = [
        {
          id: 'ORD-001',
          orderNumber: 'ORD-001',
          status: 'in-transit',
          items: ['Paracetamol 500mg', 'Ibuprofen 400mg'],
          orderDate: new Date().toISOString(),
          estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'ORD-002', 
          orderNumber: 'ORD-002',
          status: 'in-transit',
          items: ['Vitamin C 1000mg'],
          orderDate: new Date().toISOString(),
          estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'ORD-003',
          orderNumber: 'ORD-003',
          status: 'in-transit',
          items: ['Aspirin 325mg', 'Cough Syrup'],
          orderDate: new Date().toISOString(),
          estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'ORD-004',
          orderNumber: 'ORD-004',
          status: 'in-transit',
          items: ['Antibiotic 500mg', 'Pain Relief Gel'],
          orderDate: new Date().toISOString(),
          estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]
      setOrdersInTransit(demoOrders)
      setOrdersInTransitCount(demoOrders.length)
      localStorage.setItem('ordersInTransit', JSON.stringify(demoOrders))
    } catch (error) {
      console.error('Failed to fetch orders data:', error)
      setOrdersInTransit([])
      setOrdersInTransitCount(0)
    }
  }

  const fetchSubscriptionsData = async () => {
    try {
      // Try to fetch from API first
      const token = localStorage.getItem('token')
      if (token) {
        // In a real app, this would be an API call
        // const response = await apiRequest('/api/subscriptions?status=active')
        // setActiveSubscriptions(response.subscriptions || [])
        // setActiveSubscriptionsCount(response.count || 0)
      }

      // Check localStorage first, then use demo data if needed
      const savedSubscriptions = localStorage.getItem('activeSubscriptions')
      if (savedSubscriptions) {
        const subscriptions = JSON.parse(savedSubscriptions)
        setActiveSubscriptions(subscriptions)
        setActiveSubscriptionsCount(subscriptions.filter(sub => sub.status === 'active').length)
      } else {
        // Demo data
        const demoSubscriptions = [
          {
            id: 'SUB-001',
            productName: 'Diabetes Care Package',
            frequency: 'monthly',
            nextDeliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'active',
            price: 29.99
          }
        ]
        setActiveSubscriptions(demoSubscriptions)
        setActiveSubscriptionsCount(demoSubscriptions.filter(sub => sub.status === 'active').length)
        localStorage.setItem('activeSubscriptions', JSON.stringify(demoSubscriptions))
      }
    } catch (error) {
      console.error('Failed to fetch subscriptions data:', error)
      setActiveSubscriptions([])
      setActiveSubscriptionsCount(0)
    }
  }

  const addOrderInTransit = (order) => {
    const newOrders = [...ordersInTransit, order]
    setOrdersInTransit(newOrders)
    setOrdersInTransitCount(newOrders.length)
    localStorage.setItem('ordersInTransit', JSON.stringify(newOrders))
  }

  const removeOrderInTransit = (orderId) => {
    const newOrders = ordersInTransit.filter(order => order.id !== orderId)
    setOrdersInTransit(newOrders)
    setOrdersInTransitCount(newOrders.length)
    localStorage.setItem('ordersInTransit', JSON.stringify(newOrders))
  }

  const addActiveSubscription = (subscription) => {
    const newSubscriptions = [...activeSubscriptions, subscription]
    setActiveSubscriptions(newSubscriptions)
    setActiveSubscriptionsCount(newSubscriptions.length)
    localStorage.setItem('activeSubscriptions', JSON.stringify(newSubscriptions))
  }

  const removeActiveSubscription = (subscriptionId) => {
    const newSubscriptions = activeSubscriptions.filter(sub => sub.id !== subscriptionId)
    setActiveSubscriptions(newSubscriptions)
    setActiveSubscriptionsCount(newSubscriptions.length)
    localStorage.setItem('activeSubscriptions', JSON.stringify(newSubscriptions))
  }

  const updateSubscriptionStatus = (subscriptionId, newStatus) => {
    console.log('=== ORDER CONTEXT UPDATE DEBUG ===')
    console.log('Subscription ID:', subscriptionId)
    console.log('New Status:', newStatus)
    console.log('Current activeSubscriptions:', activeSubscriptions)
    
    const updatedSubscriptions = activeSubscriptions.map(sub => 
      sub.id === subscriptionId ? { ...sub, status: newStatus.toLowerCase() } : sub
    )
    
    console.log('Updated subscriptions:', updatedSubscriptions)
    setActiveSubscriptions(updatedSubscriptions)
    
    const activeCount = updatedSubscriptions.filter(sub => sub.status === 'active').length
    console.log('New active count:', activeCount)
    setActiveSubscriptionsCount(activeCount)
    
    localStorage.setItem('activeSubscriptions', JSON.stringify(updatedSubscriptions))
    console.log('Updated localStorage')
  }

  return (
    <OrderContext.Provider value={{
      ordersInTransit,
      ordersInTransitCount,
      activeSubscriptions,
      activeSubscriptionsCount,
      addOrderInTransit,
      removeOrderInTransit,
      addActiveSubscription,
      removeActiveSubscription,
      updateSubscriptionStatus,
      fetchOrdersData,
      fetchSubscriptionsData
    }}>
      {children}
    </OrderContext.Provider>
  )
}

export function useOrder() {
  const context = useContext(OrderContext)
  if (!context) {
    throw new Error('useOrder must be used within an OrderProvider')
  }
  return context
}
