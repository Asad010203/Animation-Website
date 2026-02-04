import { create } from 'zustand'

export const useStore = create((set, get) => ({
  // Loading state
  isLoading: true,
  loadingProgress: 0,
  setLoadingProgress: (progress) => set({ loadingProgress: progress }),
  setLoaded: () => set({ isLoading: false }),

  // Current section/zone
  currentSection: 'home',
  setCurrentSection: (section) => set({ currentSection: section }),

  // Auto-navigation target
  targetDestination: null,
  isNavigating: false,
  hasArrived: true, // Start as arrived (at home)
  robotOutside: true, // Robot starts outside the car at home
  setTargetDestination: (sectionId) => {
    const sections = get().sections
    const section = sections.find(s => s.id === sectionId)
    if (section) {
      set({ 
        targetDestination: section, 
        isNavigating: true, 
        hasArrived: false,
        robotExited: false,
        robotOutside: false, // Robot gets into car when navigating
        infoPanelVisible: false
      })
    }
  },
  setArrived: () => set({ isNavigating: false, hasArrived: true }),
  
  // Robot exit animation state
  robotExited: false,
  setRobotExited: (value) => set({ robotExited: value, robotOutside: value }),

  // Info panel visibility
  infoPanelVisible: false,
  infoPanelContent: null,
  showInfoPanel: (content) => set({ infoPanelVisible: true, infoPanelContent: content }),
  hideInfoPanel: () => set({ infoPanelVisible: false, robotExited: false }),

  // Vehicle controls
  vehiclePosition: [0, 0.5, 0],
  setVehiclePosition: (position) => set({ vehiclePosition: position }),

  // Camera mode
  cameraMode: 'follow', // 'follow' | 'orbit' | 'fixed'
  setCameraMode: (mode) => set({ cameraMode: mode }),

  // Audio
  audioEnabled: false,
  toggleAudio: () => set((state) => ({ audioEnabled: !state.audioEnabled })),

  // Sections data for Robionix
  sections: [
    {
      id: 'home',
      name: 'Welcome',
      position: [0, 0, 0],
      title: 'ROBIONIX Technologies',
      description: 'Empowering your industry with tailored ERP and seamless robotics integration. Let\'s revolutionize your production together!',
      features: ['ERP Solutions', 'Robotics & Automation', 'Computer Vision', 'Smart Manufacturing'],
      color: '#00d4ff'
    },
    {
      id: 'erp',
      name: 'ERP Solutions',
      position: [30, 0, 0],
      title: 'ERP Development',
      description: 'Our Industrial ERP Solution (RMES) improves efficiency and quality, reduces waste, and enhances productivity. Replace expensive imported solutions like SAP and Oracle with our tailored ERPNext solutions.',
      features: ['Unified Operations', 'Enhanced Productivity', 'Real-Time Insights', 'Scalable Solutions'],
      color: '#7b2cbf'
    },
    {
      id: 'kmes',
      name: 'KMES',
      position: [30, 0, 30],
      title: 'KMES - Knitting MES',
      description: 'Manufacturing Execution System specifically designed for Knitwear Industries. From purchasing yarn to final delivery, fully integrated and automated.',
      features: ['Yarn Processing', 'Production Planning', 'Wet Processing', 'Quality Control'],
      color: '#ff6b35'
    },
    {
      id: 'robotics',
      name: 'Robotics',
      position: [0, 0, 30],
      title: 'Robotics & Automation',
      description: 'Revolutionary robotic solutions for precision and productivity. Our cutting-edge designs ensure accuracy, reliability, and efficiency.',
      features: ['Custom Robotics', 'Industrial Automation', 'Precision Systems', 'Smart Integration'],
      color: '#00ff88'
    },
    {
      id: 'vision',
      name: 'Computer Vision',
      position: [-30, 0, 30],
      title: 'Computer Vision',
      description: 'Unlock the power of visual intelligence with customized solutions. From surveillance to quality control and analytics.',
      features: ['AI-Powered Detection', 'Quality Inspection', 'Object Recognition', 'Real-time Analytics'],
      color: '#ff00ff'
    },
    {
      id: 'embedded',
      name: 'Embedded Systems',
      position: [-30, 0, 0],
      title: 'Embedded Systems',
      description: 'Tailored embedded systems designed for precision applications. From concept to implementation, we bring your vision to life.',
      features: ['IoT Solutions', 'Smart Helmet', 'Sensor Integration', 'Firmware Development'],
      color: '#ffff00'
    },
    {
      id: 'vr',
      name: 'VR Projects',
      position: [-30, 0, -30],
      title: 'VR-Based Projects',
      description: 'Transform user engagement with immersive virtual reality experiences. Training, gaming, education, and beyond.',
      features: ['Immersive Training', 'Interactive Experiences', 'Educational VR', 'Gaming Solutions'],
      color: '#00ffff'
    },
    {
      id: 'contact',
      name: 'Contact',
      position: [0, 0, -30],
      title: 'Get In Touch',
      description: 'National University of Technology (NUTECH), I-12/2, Islamabad, Pakistan. Let\'s collaborate on your next project!',
      features: ['Email: info@robionix.com', 'Location: NUTECH, Islamabad', 'LinkedIn: Robionix Technologies'],
      color: '#ff3366'
    }
  ]
}))
