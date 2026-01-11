import { useState, useEffect } from 'react'
import supportService from '../../services/supportService'
import './FAQSection.css'

function FAQSection() {
  const [faqs, setFaqs] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [expandedFAQ, setExpandedFAQ] = useState(null)

  // Initialize with sample FAQ data
  const initializeSampleFAQs = () => {
    const sampleFAQs = [
      {
        faqId: 1,
        category: 'ORDER',
        question: 'How can I track my order?',
        answer: 'You can track your order by clicking on the "Track Order" button in the live chat or by checking your email for the tracking link. You can also view your order status in your dashboard under "My Orders".'
      },
      {
        faqId: 2,
        category: 'ORDER',
        question: 'Can I cancel my order after placing it?',
        answer: 'Yes, you can cancel your order within 2 hours of placing it. After that, the order enters processing and cannot be cancelled. Please contact customer support immediately if you need to cancel.'
      },
      {
        faqId: 3,
        category: 'ORDER',
        question: 'How do I modify my order?',
        answer: 'Order modifications can be made within 1 hour of placing the order. Contact our customer support team through live chat or call us at our helpline for immediate assistance.'
      },
      {
        faqId: 4,
        category: 'PAYMENT',
        question: 'What payment methods do you accept?',
        answer: 'We accept all major credit cards, debit cards, UPI, net banking, and digital wallets like Paytm, Google Pay, and PhonePe. Cash on delivery is available for orders below ₹2000.'
      },
      {
        faqId: 5,
        category: 'PAYMENT',
        question: 'Is my payment information secure?',
        answer: 'Yes, we use industry-standard SSL encryption to protect your payment information. All transactions are processed through secure payment gateways and we never store your card details.'
      },
      {
        faqId: 6,
        category: 'PAYMENT',
        question: 'Can I get a refund?',
        answer: 'Refunds are processed within 5-7 business days for eligible returns. The amount will be credited to your original payment method. Please check our refund policy for detailed terms and conditions.'
      },
      {
        faqId: 7,
        category: 'DELIVERY',
        question: 'What are your delivery charges?',
        answer: 'Delivery is free for orders above ₹500. For orders below ₹500, a nominal delivery charge of ₹40 applies. Express delivery options are available at additional cost.'
      },
      {
        faqId: 8,
        category: 'DELIVERY',
        question: 'How long does delivery take?',
        answer: 'Standard delivery takes 3-5 business days within major cities. Express delivery takes 1-2 business days. Remote areas may take additional 2-3 days.'
      },
      {
        faqId: 9,
        category: 'DELIVERY',
        question: 'Do you deliver to my area?',
        answer: 'We deliver to over 20,000 pin codes across India. You can check if we deliver to your area by entering your pin code during checkout or contacting our support team.'
      },
      {
        faqId: 10,
        category: 'PRODUCT',
        question: 'Are your medicines genuine?',
        answer: 'Yes, all our medicines are sourced directly from manufacturers and authorized distributors. We are a licensed pharmacy and follow all regulatory guidelines.'
      },
      {
        faqId: 11,
        category: 'PRODUCT',
        question: 'Do you sell only prescription medicines?',
        answer: 'We sell both prescription and OTC (over-the-counter) medicines. Prescription medicines require a valid prescription from a registered medical practitioner.'
      },
      {
        faqId: 12,
        category: 'PRODUCT',
        question: 'What if a product is out of stock?',
        answer: 'If a product is out of stock, you can add it to your wishlist. We will notify you as soon as the product is available. You can also check for similar alternatives.'
      },
      {
        faqId: 13,
        category: 'PRESCRIPTION',
        question: 'How do I upload my prescription?',
        answer: 'You can upload your prescription during checkout or through the "Prescription Upload" section in your dashboard. Make sure the prescription is clear and includes the doctor\'s signature and registration number.'
      },
      {
        faqId: 14,
        category: 'PRESCRIPTION',
        question: 'Is my prescription valid?',
        answer: 'Prescriptions are valid for 6 months from the date of issue. For chronic conditions, some prescriptions may be valid for longer periods. Our pharmacists will verify all prescriptions.'
      },
      {
        faqId: 15,
        category: 'PRESCRIPTION',
        question: 'Can I order without a prescription?',
        answer: 'No, prescription medicines cannot be dispensed without a valid prescription. However, you can consult our online doctors to get a valid prescription for your required medicines.'
      }
    ]
    
    setFaqs(sampleFAQs)
    setCategories(['all', 'ORDER', 'PAYMENT', 'DELIVERY', 'PRODUCT', 'PRESCRIPTION'])
    setLoading(false)
  }

  useEffect(() => {
    // Initialize with sample data
    initializeSampleFAQs()
  }, [])

  useEffect(() => {
    console.log('Category changed to:', selectedCategory)
    filterFAQsByCategory(selectedCategory)
  }, [selectedCategory])

  const filterFAQsByCategory = (category) => {
    const allFAQs = [
      {
        faqId: 1,
        category: 'ORDER',
        question: 'How can I track my order?',
        answer: 'You can track your order by clicking on the "Track Order" button in the live chat or by checking your email for the tracking link. You can also view your order status in your dashboard under "My Orders".'
      },
      {
        faqId: 2,
        category: 'ORDER',
        question: 'Can I cancel my order after placing it?',
        answer: 'Yes, you can cancel your order within 2 hours of placing it. After that, the order enters processing and cannot be cancelled. Please contact customer support immediately if you need to cancel.'
      },
      {
        faqId: 3,
        category: 'ORDER',
        question: 'How do I modify my order?',
        answer: 'Order modifications can be made within 1 hour of placing the order. Contact our customer support team through live chat or call us at our helpline for immediate assistance.'
      },
      {
        faqId: 4,
        category: 'PAYMENT',
        question: 'What payment methods do you accept?',
        answer: 'We accept all major credit cards, debit cards, UPI, net banking, and digital wallets like Paytm, Google Pay, and PhonePe. Cash on delivery is available for orders below ₹2000.'
      },
      {
        faqId: 5,
        category: 'PAYMENT',
        question: 'Is my payment information secure?',
        answer: 'Yes, we use industry-standard SSL encryption to protect your payment information. All transactions are processed through secure payment gateways and we never store your card details.'
      },
      {
        faqId: 6,
        category: 'PAYMENT',
        question: 'Can I get a refund?',
        answer: 'Refunds are processed within 5-7 business days for eligible returns. The amount will be credited to your original payment method. Please check our refund policy for detailed terms and conditions.'
      },
      {
        faqId: 7,
        category: 'DELIVERY',
        question: 'What are your delivery charges?',
        answer: 'Delivery is free for orders above ₹500. For orders below ₹500, a nominal delivery charge of ₹40 applies. Express delivery options are available at additional cost.'
      },
      {
        faqId: 8,
        category: 'DELIVERY',
        question: 'How long does delivery take?',
        answer: 'Standard delivery takes 3-5 business days within major cities. Express delivery takes 1-2 business days. Remote areas may take additional 2-3 days.'
      },
      {
        faqId: 9,
        category: 'DELIVERY',
        question: 'Do you deliver to my area?',
        answer: 'We deliver to over 20,000 pin codes across India. You can check if we deliver to your area by entering your pin code during checkout or contacting our support team.'
      },
      {
        faqId: 10,
        category: 'PRODUCT',
        question: 'Are your medicines genuine?',
        answer: 'Yes, all our medicines are sourced directly from manufacturers and authorized distributors. We are a licensed pharmacy and follow all regulatory guidelines.'
      },
      {
        faqId: 11,
        category: 'PRODUCT',
        question: 'Do you sell only prescription medicines?',
        answer: 'We sell both prescription and OTC (over-the-counter) medicines. Prescription medicines require a valid prescription from a registered medical practitioner.'
      },
      {
        faqId: 12,
        category: 'PRODUCT',
        question: 'What if a product is out of stock?',
        answer: 'If a product is out of stock, you can add it to your wishlist. We will notify you as soon as the product is available. You can also check for similar alternatives.'
      },
      {
        faqId: 13,
        category: 'PRESCRIPTION',
        question: 'How do I upload my prescription?',
        answer: 'You can upload your prescription during checkout or through the "Prescription Upload" section in your dashboard. Make sure the prescription is clear and includes the doctor\'s signature and registration number.'
      },
      {
        faqId: 14,
        category: 'PRESCRIPTION',
        question: 'Is my prescription valid?',
        answer: 'Prescriptions are valid for 6 months from the date of issue. For chronic conditions, some prescriptions may be valid for longer periods. Our pharmacists will verify all prescriptions.'
      },
      {
        faqId: 15,
        category: 'PRESCRIPTION',
        question: 'Can I order without a prescription?',
        answer: 'No, prescription medicines cannot be dispensed without a valid prescription. However, you can consult our online doctors to get a valid prescription for your required medicines.'
      }
    ]
    
    if (category === 'all') {
      setFaqs(allFAQs)
    } else {
      setFaqs(allFAQs.filter(faq => faq.category === category))
    }
  }

  const fetchFAQsAndCategories = async () => {
    try {
      console.log('Fetching FAQ categories...')
      const [categoriesResponse] = await Promise.all([
        supportService.getFAQCategories()
      ])
      console.log('Categories response:', categoriesResponse)
      setCategories(['all', ...(categoriesResponse.data || [])])
    } catch (err) {
      console.error('Error fetching categories:', err)
    }
  }

  const fetchAllFAQs = async () => {
    try {
      setLoading(true)
      console.log('Fetching all FAQs...')
      const response = await supportService.getAllFAQs()
      console.log('FAQs response:', response)
      setFaqs(response.data || [])
      setError(null)
    } catch (err) {
      console.error('Error fetching FAQs:', err)
      setError('Failed to load FAQs')
    } finally {
      setLoading(false)
    }
  }

  const fetchFAQsByCategory = async (category) => {
    try {
      setLoading(true)
      console.log('Fetching FAQs for category:', category)
      const response = await supportService.getFAQsByCategory(category)
      console.log('Category FAQs response:', response)
      setFaqs(response.data || [])
      setError(null)
    } catch (err) {
      console.error('Error fetching FAQs by category:', err)
      setError('Failed to load FAQs')
    } finally {
      setLoading(false)
    }
  }

  const toggleFAQ = (faqId) => {
    console.log('Toggling FAQ:', faqId, 'Current expanded:', expandedFAQ)
    setExpandedFAQ(expandedFAQ === faqId ? null : faqId)
  }

  const getCategoryIcon = (category) => {
    const icons = {
      'ORDER': '📦',
      'PAYMENT': '💳',
      'DELIVERY': '🚚',
      'PRODUCT': '💊',
      'PRESCRIPTION': '📋',
      'OTHER': '📝'
    }
    return icons[category] || '❓'
  }

  if (loading && faqs.length === 0) {
    return (
      <div className="faq-section">
        <div className="faq-header">
          <h2>Frequently Asked Questions</h2>
          <p>Find answers to common questions about our services</p>
        </div>
        <div className="loading-faqs">
          <div className="loading-spinner"></div>
          <p>Loading FAQs...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="faq-section">
      <div className="faq-header">
        <h2>Frequently Asked Questions</h2>
        <p>Find answers to common questions about our services</p>
      </div>

      {error && (
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          <p>{error}</p>
          <button onClick={() => {
            if (selectedCategory === 'all') {
              fetchAllFAQs()
            } else {
              fetchFAQsByCategory(selectedCategory)
            }
          }} className="retry-btn">
            Retry
          </button>
        </div>
      )}

      <div className="faq-list">
        {faqs.length === 0 ? (
          <div className="no-faqs">
            <div className="no-faqs-icon">🔍</div>
            <h3>No FAQs Found</h3>
            <p>
              No FAQs available in this category.
            </p>
          </div>
        ) : (
          faqs.map(faq => (
            <div key={faq.faqId} className="faq-item">
              <button
                onClick={() => toggleFAQ(faq.faqId)}
                className={`faq-question ${expandedFAQ === faq.faqId ? 'expanded' : ''}`}
              >
                <div className="question-content">
                  <span className="category-badge">{faq.category}</span>
                  <h3>{faq.question}</h3>
                </div>
                <span className="expand-icon">
                  {expandedFAQ === faq.faqId ? '−' : '+'}
                </span>
              </button>
              
              {expandedFAQ === faq.faqId && (
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="faq-footer">
        <div className="help-card">
          <h4>Still need help?</h4>
          <p>Can't find what you're looking for? Our support team is here to help!</p>
          <div className="help-actions">
            <button className="chat-btn">💬 Start Live Chat</button>
            <button className="contact-btn">📧 Contact Support</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FAQSection
