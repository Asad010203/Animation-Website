import { useStore } from '../../store/useStore'

export default function InfoPanel() {
  const infoPanelVisible = useStore((state) => state.infoPanelVisible)
  const infoPanelContent = useStore((state) => state.infoPanelContent)
  const hideInfoPanel = useStore((state) => state.hideInfoPanel)
  const setTargetDestination = useStore((state) => state.setTargetDestination)

  const handleClose = () => {
    hideInfoPanel()
  }

  const handleGoHome = () => {
    hideInfoPanel()
    setTargetDestination('home')
  }

  if (!infoPanelContent) return null

  return (
    <div className={`info-panel ${infoPanelVisible ? 'visible' : ''}`}>
      <button className="close-btn" onClick={handleClose}>×</button>
      
      <div className="panel-header" style={{ borderColor: infoPanelContent.color }}>
        <h2 style={{ color: infoPanelContent.color }}>
          {infoPanelContent.title}
        </h2>
      </div>
      
      <p className="description">{infoPanelContent.description}</p>
      
      {infoPanelContent.features && (
        <div className="features-list">
          <h4>Key Features:</h4>
          <ul>
            {infoPanelContent.features.map((feature, index) => (
              <li key={index} style={{ '--delay': `${index * 0.1}s` }}>
                <span className="feature-icon" style={{ background: infoPanelContent.color }}>✓</span>
                {feature}
              </li>
            ))}
          </ul>
        </div>
      )}
      
      <div className="button-group">
        <a 
          href={`https://robionix.com/${infoPanelContent.id === 'contact' ? 'contact' : 'services'}`}
          target="_blank" 
          rel="noopener noreferrer"
          className="cta-button"
          style={{ '--btn-color': infoPanelContent.color }}
        >
          {infoPanelContent.id === 'contact' ? 'Book Appointment' : 'Learn More'}
        </a>
        <button className="home-button" onClick={handleGoHome}>
          ← Return Home
        </button>
      </div>
    </div>
  )
}
