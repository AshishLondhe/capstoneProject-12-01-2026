import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import './LandingPage.css'

function LandingPage() {
  const navigate = useNavigate()
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    setIsLoaded(true)
  }, [])

  const handleShopNow = () => {
    navigate('/login')
  }

  const handlePrescription = () => {
    navigate('/login')
  }

  const handleConsultation = () => {
    navigate('/login')
  }

  return (
    <div className={`enhanced-landing-page ${isLoaded ? 'loaded' : ''}`}>
      {/* Logo Header */}
      <header className="landing-header">
        <Link to="/" className="logo-link">
          <div className="logo">
            <div className="logo-icon">
              BW
            </div>
            <span className="logo-text">
              Bluewall Drugs
            </span>
          </div>
        </Link>
      </header>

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
          </div>
        </div>
      </section>

      {/* Bottom Overlay Sections */}
      <div className="bottom-overlay">
        <div className="overlay-cards">
          <div
            className="overlay-card"
            role="button"
            tabIndex={0}
            onClick={() => navigate('/login')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') navigate('/login')
            }}
          >
            <span>🏥</span>
            <h3>Medbudy</h3>
          </div>
          <div className="overlay-card" style={{ opacity: 0.8 }}>
            <span>📊</span>
            <h3>Medbiz</h3>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LandingPage
