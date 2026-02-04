import { useEffect, useState } from 'react'
import { useStore } from '../../store/useStore'

export default function LoadingScreen() {
  const isLoading = useStore((state) => state.isLoading)
  const setLoaded = useStore((state) => state.setLoaded)
  const [progress, setProgress] = useState(0)

  // Simulate loading progress and auto-complete after 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setTimeout(() => setLoaded(), 300)
          return 100
        }
        return prev + 5
      })
    }, 50)

    return () => clearInterval(interval)
  }, [setLoaded])

  return (
    <div className={`loading-screen ${!isLoading ? 'hidden' : ''}`}>
      <div className="loading-logo">ROBIONIX</div>
      <div className="loading-bar-container">
        <div 
          className="loading-bar" 
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
