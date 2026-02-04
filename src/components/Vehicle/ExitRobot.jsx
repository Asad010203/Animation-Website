import { useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, Billboard, Html } from '@react-three/drei'
import * as THREE from 'three'
import { useStore } from '../../store/useStore'

export default function ExitRobot({ initialSection = null, startOutside = false }) {
  const groupRef = useRef()
  const robotRef = useRef()
  const robotExited = useStore((state) => state.robotExited)
  const targetDestination = useStore((state) => state.targetDestination)
  const infoPanelVisible = useStore((state) => state.infoPanelVisible)
  
  // Animation state - if startOutside, begin already exited
  const [exitProgress, setExitProgress] = useState(startOutside ? 1 : 0)
  const [isWaving, setIsWaving] = useState(startOutside)
  const [showHologram, setShowHologram] = useState(startOutside)
  
  // Robot position (starts inside car, moves out)
  const robotPosition = useRef(new THREE.Vector3(
    startOutside ? 2.5 : 0, 
    startOutside ? 0 : 0.5, 
    startOutside ? 1 : 0
  ))
  const armRotation = useRef(0)
  
  // Use initialSection if no targetDestination yet
  const currentSection = targetDestination || initialSection
  
  useEffect(() => {
    if (robotExited && !startOutside) {
      // Start exit animation
      const exitInterval = setInterval(() => {
        setExitProgress(prev => {
          if (prev >= 1) {
            clearInterval(exitInterval)
            setIsWaving(true)
            setTimeout(() => setShowHologram(true), 1000)
            return 1
          }
          return prev + 0.02
        })
      }, 30)
      
      return () => clearInterval(exitInterval)
    }
  }, [robotExited, startOutside])
  
  useFrame((state) => {
    if (!robotRef.current) return
    
    const time = state.clock.elapsedTime
    
    // Exit animation - robot moves to the side of the car (only if not starting outside)
    if (exitProgress < 1 && !startOutside) {
      robotPosition.current.x = THREE.MathUtils.lerp(0, 2.5, exitProgress)
      robotPosition.current.y = THREE.MathUtils.lerp(0.5, 0, Math.min(exitProgress * 2, 1))
      robotPosition.current.z = THREE.MathUtils.lerp(0, 1, exitProgress)
    }
    
    robotRef.current.position.copy(robotPosition.current)
    
    // Waving animation
    if (isWaving) {
      armRotation.current = Math.sin(time * 5) * 0.5 + 0.5
    }
    
    // Idle bobbing
    if (exitProgress >= 1) {
      robotRef.current.position.y = robotPosition.current.y + Math.sin(time * 2) * 0.05
    }
  })

  // Show if robotExited OR if starting outside
  if (!robotExited && !startOutside) return null

  // Check if we're at home for different hologram positioning
  const isHome = currentSection?.id === 'home'

  return (
    <group ref={groupRef}>
      {/* Humanoid Robot */}
      <group ref={robotRef} position={[0, 0.5, 0]}>
        <HumanoidRobot 
          armRotation={armRotation.current} 
          isWaving={isWaving}
          color={currentSection?.color || '#00d4ff'}
        />
        
        {/* Speech bubble / Hologram display */}
        {showHologram && currentSection && (
          <ServiceHologram section={currentSection} isHome={isHome} />
        )}
      </group>
    </group>
  )
}

function HumanoidRobot({ armRotation = 0, isWaving = false, color = '#00d4ff' }) {
  const headRef = useRef()
  const leftArmRef = useRef()
  const rightArmRef = useRef()
  const eyeLeftRef = useRef()
  const eyeRightRef = useRef()
  
  // Robot body color - white/silver for visibility
  const bodyColor = '#ffffff'
  const darkAccent = '#e0e0e0'
  const glowColor = '#ffff00' // Yellow glow
  
  useFrame((state) => {
    const time = state.clock.elapsedTime
    
    // Head look around
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(time * 0.5) * 0.3
    }
    
    // Eye glow pulse
    const eyeIntensity = 1.5 + Math.sin(time * 3) * 0.5
    if (eyeLeftRef.current) eyeLeftRef.current.material.emissiveIntensity = eyeIntensity
    if (eyeRightRef.current) eyeRightRef.current.material.emissiveIntensity = eyeIntensity
    
    // Right arm wave if waving
    if (rightArmRef.current && isWaving) {
      rightArmRef.current.rotation.z = -Math.PI / 4 - armRotation
      rightArmRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 5) * 0.3
    }
    
    // Left arm gesture
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = Math.sin(time * 2) * 0.1
    }
  })

  return (
    <group scale={1.2}>
      {/* Body - Torso */}
      <mesh castShadow position={[0, 1, 0]}>
        <capsuleGeometry args={[0.35, 0.6, 8, 16]} />
        <meshStandardMaterial 
          color={bodyColor}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>
      
      {/* Chest plate */}
      <mesh position={[0, 1.1, 0.3]}>
        <boxGeometry args={[0.5, 0.4, 0.1]} />
        <meshStandardMaterial 
          color={darkAccent}
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>
      
      {/* Chest core */}
      <mesh position={[0, 1.1, 0.36]}>
        <circleGeometry args={[0.12, 16]} />
        <meshStandardMaterial 
          color={glowColor}
          emissive={glowColor}
          emissiveIntensity={2}
        />
      </mesh>
      <pointLight position={[0, 1.1, 0.5]} color={glowColor} intensity={1} distance={5} />
      
      {/* Head */}
      <group ref={headRef} position={[0, 1.8, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.4, 0.45, 0.35]} />
          <meshStandardMaterial 
            color={bodyColor}
            metalness={0.3}
            roughness={0.4}
          />
        </mesh>
        
        {/* Face plate */}
        <mesh position={[0, 0, 0.18]}>
          <boxGeometry args={[0.35, 0.4, 0.02]} />
          <meshStandardMaterial 
            color={darkAccent}
            metalness={0.5}
            roughness={0.3}
          />
        </mesh>
        
        {/* Eyes - Yellow glowing */}
        <mesh ref={eyeLeftRef} position={[-0.1, 0.05, 0.19]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial 
            color={glowColor}
            emissive={glowColor}
            emissiveIntensity={2}
          />
        </mesh>
        <mesh ref={eyeRightRef} position={[0.1, 0.05, 0.19]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial 
            color={glowColor}
            emissive={glowColor}
            emissiveIntensity={2}
          />
        </mesh>
        
        {/* Antenna */}
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.2, 8]} />
          <meshStandardMaterial color="#888" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial 
            color="#ff0000"
            emissive="#ff0000"
            emissiveIntensity={3}
          />
        </mesh>
      </group>
      
      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.5, 1.2, 0]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.08, 0.4, 8, 16]} />
          <meshStandardMaterial color={bodyColor} metalness={0.3} roughness={0.4} />
        </mesh>
        {/* Forearm */}
        <mesh position={[0, -0.4, 0]}>
          <capsuleGeometry args={[0.06, 0.3, 8, 16]} />
          <meshStandardMaterial color={darkAccent} metalness={0.4} roughness={0.3} />
        </mesh>
        {/* Hand */}
        <mesh position={[0, -0.65, 0]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshStandardMaterial color={glowColor} emissive={glowColor} emissiveIntensity={0.8} />
        </mesh>
      </group>
      
      {/* Right Arm - Waving */}
      <group ref={rightArmRef} position={[0.5, 1.2, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.08, 0.4, 8, 16]} />
          <meshStandardMaterial color={bodyColor} metalness={0.3} roughness={0.4} />
        </mesh>
        {/* Forearm */}
        <mesh position={[0, -0.4, 0]}>
          <capsuleGeometry args={[0.06, 0.3, 8, 16]} />
          <meshStandardMaterial color={darkAccent} metalness={0.4} roughness={0.3} />
        </mesh>
        {/* Hand */}
        <mesh position={[0, -0.65, 0]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshStandardMaterial color={glowColor} emissive={glowColor} emissiveIntensity={0.8} />
        </mesh>
      </group>
      
      {/* Legs */}
      <group position={[-0.15, 0.2, 0]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.1, 0.5, 8, 16]} />
          <meshStandardMaterial color={bodyColor} metalness={0.3} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <boxGeometry args={[0.15, 0.1, 0.25]} />
          <meshStandardMaterial color={darkAccent} metalness={0.4} roughness={0.3} />
        </mesh>
      </group>
      <group position={[0.15, 0.2, 0]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.1, 0.5, 8, 16]} />
          <meshStandardMaterial color={bodyColor} metalness={0.3} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <boxGeometry args={[0.15, 0.1, 0.25]} />
          <meshStandardMaterial color={darkAccent} metalness={0.4} roughness={0.3} />
        </mesh>
      </group>
      
      {/* Extra glow light on robot */}
      <pointLight position={[0, 1.5, 0]} color="#ffffff" intensity={0.5} distance={4} />
    </group>
  )
}

function ServiceHologram({ section, isHome = false }) {
  const groupRef = useRef()
  const [visibleFeatures, setVisibleFeatures] = useState(0)
  
  useEffect(() => {
    // Animate features appearing one by one
    if (section.features) {
      const interval = setInterval(() => {
        setVisibleFeatures(prev => {
          if (prev >= section.features.length) {
            clearInterval(interval)
            return prev
          }
          return prev + 1
        })
      }, 500)
      return () => clearInterval(interval)
    }
  }, [section])
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1
    }
  })

  // Position: closer to robot head for home, higher for other sections
  const yPosition = isHome ? 3 : 4.5
  const titleY = isHome ? 0.5 : 0.8
  const featuresStartY = isHome ? -0.2 : 0.3
  const featuresSpacing = isHome ? 0.4 : 0.35
  const ringY = isHome ? -0.5 : -0.3

  return (
    <group ref={groupRef} position={[0, yPosition, 0]}>
      {/* Hologram base ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ringY, 0]}>
        <torusGeometry args={[1.5, 0.03, 8, 32]} />
        <meshStandardMaterial 
          color={section.color}
          emissive={section.color}
          emissiveIntensity={1}
          transparent
          opacity={0.8}
        />
      </mesh>
      
      {/* Title */}
      <Billboard position={[0, titleY, 0]}>
        <Text
          fontSize={0.4}
          color={section.color}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          {section.title || section.name}
        </Text>
      </Billboard>
      
      {/* Features list - positioned based on home or other sections */}
      {section.features && section.features.slice(0, visibleFeatures).map((feature, i) => (
        <Billboard key={i} position={[0, featuresStartY - i * featuresSpacing, 0]}>
          <Text
            fontSize={0.18}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
          >
            ● {feature}
          </Text>
        </Billboard>
      ))}
      
      {/* Hologram glow effect */}
      <pointLight position={[0, 0, 0]} color={section.color} intensity={1} distance={5} />
      
      {/* Floating particles around hologram */}
      <HologramParticles color={section.color} />
    </group>
  )
}

function HologramParticles({ color }) {
  const particlesRef = useRef([])
  
  useFrame((state) => {
    particlesRef.current.forEach((particle, i) => {
      if (particle) {
        const time = state.clock.elapsedTime + i * 0.5
        particle.position.x = Math.sin(time * 2) * (1 + i * 0.2)
        particle.position.y = Math.cos(time * 1.5) * 0.5 + i * 0.3
        particle.position.z = Math.cos(time * 2) * (1 + i * 0.2)
      }
    })
  })

  return (
    <group>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh 
          key={i} 
          ref={(el) => (particlesRef.current[i] = el)}
          position={[0, i * 0.3, 0]}
        >
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial 
            color={color}
            emissive={color}
            emissiveIntensity={2}
            transparent
            opacity={0.8}
          />
        </mesh>
      ))}
    </group>
  )
}
