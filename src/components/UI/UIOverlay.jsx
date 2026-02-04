import { useStore } from '../../store/useStore'
import InfoPanel from './InfoPanel'

export default function UIOverlay({ showInstructions }) {
  const sections = useStore((state) => state.sections)
  const currentSection = useStore((state) => state.currentSection)
  const setTargetDestination = useStore((state) => state.setTargetDestination)
  const isNavigating = useStore((state) => state.isNavigating)
  const targetDestination = useStore((state) => state.targetDestination)
  const hideInfoPanel = useStore((state) => state.hideInfoPanel)

  const handleNavClick = (section) => {
    if (!isNavigating) {
      hideInfoPanel()
      setTargetDestination(section.id)
    }
  }

  const handleLogoClick = () => {
    if (!isNavigating) {
      hideInfoPanel()
      setTargetDestination('home')
    }
  }

  return (
    <div className="ui-overlay">
      {/* Logo - Click to go home */}
      <div className="logo" onClick={handleLogoClick} title="Return to Welcome">ROBIONIX</div>

      {/* Navigation Status */}
      {isNavigating && targetDestination && (
        <div className="navigation-status">
          <div className="nav-indicator">
            <span className="pulse-dot"></span>
            Navigating to {targetDestination.name}...
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="nav-menu">
        {sections.filter(s => s.id !== 'home').map((section) => (
          <button
            key={section.id}
            className={`nav-item ${targetDestination?.id === section.id ? 'active' : ''} ${isNavigating ? 'disabled' : ''}`}
            onClick={() => handleNavClick(section)}
            style={{ 
              '--section-color': section.color,
              borderColor: targetDestination?.id === section.id ? section.color : 'transparent'
            }}
          >
            {section.name}
          </button>
        ))}
      </nav>

      {/* Info Panel */}
      <InfoPanel />

      {/* Instructions */}
      {showInstructions && !isNavigating && (
        <div className="instructions">
          <span>
            Click on any section above to navigate
          </span>
          <span>
            The car will drive automatically!
          </span>
        </div>
      )}
    </div>
  )
}
