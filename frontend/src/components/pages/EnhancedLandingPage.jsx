import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './EnhancedLandingPage.css'

function EnhancedLandingPage() {
  const navigate = useNavigate()
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    setIsLoaded(true)
  }, [])

  const handleShopNow = () => {
    navigate('/catalogue')
  }

  const handlePrescription = () => {
    navigate('/prescription')
  }

  const handleConsultation = () => {
    navigate('/support')
  }

  return (
    <div className={`enhanced-landing-page ${isLoaded ? 'loaded' : ''}`}>
      {/* Hero Section with Background */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="background-overlay"></div>
        </div>
        
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              Your Family's Health,<br />
              Our Trusted Care
            </h1>
            <p className="hero-subtitle">
              Quality medicines, expert advice, and convenient delivery<br />
              for your loved ones' well-being
            </p>
            <div className="hero-stats">
              <div className="stat-item">
                <span className="stat-number">10M+</span>
                <span className="stat-label">Happy Families</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">50K+</span>
                <span className="stat-label">Medicines</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">24/7</span>
                <span className="stat-label">Support</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="trust-section">
        <div className="container">
          <div className="trust-badges">
            <div className="badge">
              <div className="badge-icon">🏥</div>
              <div className="badge-text">
                <h3>WHO Certified</h3>
                <p>International quality standards</p>
              </div>
            </div>
            <div className="badge">
              <div className="badge-icon">💊</div>
              <div className="badge-text">
                <h3>100% Genuine</h3>
                <p>Authentic medicines guaranteed</p>
              </div>
            </div>
            <div className="badge">
              <div className="badge-icon">🚚</div>
              <div className="badge-text">
                <h3>Fast Delivery</h3>
                <p>Same-day delivery available</p>
              </div>
            </div>
            <div className="badge">
              <div className="badge-icon">👨‍⚕️</div>
              <div className="badge-text">
                <h3>Expert Pharmacists</h3>
                <p>Professional guidance always</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services-section">
        <div className="container">
          <div className="section-header">
            <h2>Complete Healthcare Solutions</h2>
            <p>Everything your family needs for better health</p>
          </div>
          
          <div className="services-grid">
            <div className="service-card" onClick={handleShopNow}>
              <div className="service-icon">🛒</div>
              <h3>Shop Medicines</h3>
              <p>Browse our extensive collection of prescription and OTC medicines</p>
              <button className="service-btn">Shop Now</button>
            </div>
            
            <div className="service-card" onClick={handlePrescription}>
              <div className="service-icon">📋</div>
              <h3>Upload Prescription</h3>
              <p>Get your prescribed medicines delivered to your doorstep</p>
              <button className="service-btn">Upload Now</button>
            </div>
            
            <div className="service-card" onClick={handleConsultation}>
              <div className="service-icon">💬</div>
              <h3>Health Consultation</h3>
              <p>Connect with healthcare experts for personalized advice</p>
              <button className="service-btn">Consult Now</button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="features-grid">
            <div className="feature">
              <div className="feature-icon">🔒</div>
              <h3>Secure & Private</h3>
              <p>Your health information is always protected with advanced security</p>
            </div>
            <div className="feature">
              <div className="feature-icon">💳</div>
              <h3>Easy Payments</h3>
              <p>Multiple payment options including cash on delivery</p>
            </div>
            <div className="feature">
              <div className="feature-icon">📱</div>
              <h3>Mobile App</h3>
              <p>Order medicines anytime, anywhere with our mobile app</p>
            </div>
            <div className="feature">
              <div className="feature-icon">🎁</div>
              <h3>Loyalty Rewards</h3>
              <p>Earn points on every purchase and get exclusive discounts</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Start Your Health Journey Today</h2>
            <p>Join millions of families who trust us with their healthcare needs</p>
            <div className="cta-buttons">
              <button className="cta-primary" onClick={handleShopNow}>
                Shop Medicines
              </button>
              <button className="cta-secondary" onClick={handleConsultation}>
                Talk to Expert
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default EnhancedLandingPage
