import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, Html, Billboard } from '@react-three/drei'
import * as THREE from 'three'
import { useStore } from '../../store/useStore'
import Robot3D, { MiniBot } from '../Models/Robot3D'
import { 
  ERPAnimation, 
  KMESAnimation, 
  RoboticsAnimation, 
  VisionAnimation, 
  VRAnimation 
} from '../Models/ZoneAnimations'

export default function SectionZone({ section }) {
  const groupRef = useRef()
  const glowRef = useRef()
  const [hovered, setHovered] = useState(false)
  const [active, setActive] = useState(false)
  
  const showInfoPanel = useStore((state) => state.showInfoPanel)
  const vehiclePosition = useStore((state) => state.vehiclePosition)
  
  // Check if vehicle is near this zone
  useFrame((state) => {
    if (!groupRef.current) return
    
    const distance = new THREE.Vector3(...vehiclePosition)
      .distanceTo(new THREE.Vector3(...section.position))
    
    const isNear = distance < 12
    
    if (isNear !== active) {
      setActive(isNear)
      if (isNear) {
        showInfoPanel(section)
      }
    }
    
    // Animate glow
    if (glowRef.current) {
      glowRef.current.rotation.y += 0.01
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1
      glowRef.current.scale.setScalar(active ? scale * 1.2 : scale)
    }
  })

  // Skip home position (center)
  if (section.id === 'home') {
    return (
      <group position={section.position}>
        {/* Central ROBIONIX logo/monument */}
        <CentralMonument />
      </group>
    )
  }

  return (
    <group 
      ref={groupRef}
      position={section.position}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Platform base */}
      <mesh receiveShadow position={[0, 0.1, 0]}>
        <cylinderGeometry args={[6, 7, 0.2, 32]} />
        <meshStandardMaterial 
          color="#1a1a2e"
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      {/* Glow ring */}
      <mesh 
        ref={glowRef}
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, 0.25, 0]}
      >
        <ringGeometry args={[5.5, 6.5, 32]} />
        <meshBasicMaterial 
          color={section.color}
          transparent
          opacity={active ? 0.8 : 0.4}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Vertical pillars */}
      {[0, 1, 2, 3].map((i) => {
        const angle = (i / 4) * Math.PI * 2
        const x = Math.cos(angle) * 5
        const z = Math.sin(angle) * 5
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh castShadow>
              <boxGeometry args={[0.3, 4, 0.3]} />
              <meshStandardMaterial 
                color="#1a1a2e"
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>
            {/* Pillar light */}
            <mesh position={[0, 4, 0]}>
              <sphereGeometry args={[0.15, 16, 16]} />
              <meshStandardMaterial 
                color={section.color}
                emissive={section.color}
                emissiveIntensity={active ? 2 : 1}
              />
            </mesh>
            <pointLight 
              position={[0, 4, 0]} 
              color={section.color} 
              intensity={active ? 1 : 0.3} 
              distance={10} 
            />
          </group>
        )
      })}

      {/* Central icon/symbol */}
      <ZoneSymbol section={section} active={active} />

      {/* Floating label */}
      <Billboard position={[0, 6, 0]}>
        <Text
          fontSize={1}
          color={section.color}
          anchorX="center"
          anchorY="middle"
          font="/fonts/orbitron.woff"
          outlineWidth={0.05}
          outlineColor="#000000"
        >
          {section.name}
        </Text>
      </Billboard>
    </group>
  )
}

function CentralMonument() {
  const groupRef = useRef()
  const ringsRef = useRef([])
  const textRef = useRef()
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.003
    }
    ringsRef.current.forEach((ring, i) => {
      if (ring) {
        ring.rotation.z = state.clock.elapsedTime * (0.3 + i * 0.15)
      }
    })
  })

  return (
    <group>
      {/* Interactive Robot greeting visitors */}
      <Robot3D position={[3, 0, 3]} scale={1.5} color="#00d4ff" />
      
      {/* Mini helper bots */}
      <MiniBot position={[-4, 2, -2]} color="#7b2cbf" speed={1.2} />
      <MiniBot position={[4, 3, -3]} color="#00ff88" speed={0.8} />
      <MiniBot position={[-3, 2.5, 4]} color="#ff6b35" speed={1} />
      
      <group ref={groupRef}>
        {/* Central pillar */}
        <mesh castShadow position={[0, 4, 0]}>
          <cylinderGeometry args={[0.3, 0.8, 8, 8]} />
          <meshStandardMaterial 
            color="#1a1a2e"
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>

        {/* Floating rings */}
        {[0, 1, 2].map((i) => (
          <mesh 
            key={i}
            ref={(el) => (ringsRef.current[i] = el)}
            position={[0, 4 + i * 1.5, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[2.5 - i * 0.4, 0.08, 16, 48]} />
            <meshStandardMaterial 
              color={['#00d4ff', '#7b2cbf', '#00ff88'][i]}
              emissive={['#00d4ff', '#7b2cbf', '#00ff88'][i]}
              emissiveIntensity={0.8}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        ))}

        {/* Top orb - pulsing core */}
        <mesh position={[0, 9, 0]}>
          <sphereGeometry args={[0.6, 32, 32]} />
          <meshStandardMaterial 
            color="#00d4ff"
            emissive="#00d4ff"
            emissiveIntensity={1.5}
            metalness={0.5}
            roughness={0}
          />
        </mesh>
        
        {/* Energy beams going up */}
        <mesh position={[0, 6, 0]}>
          <cylinderGeometry args={[0.05, 0.2, 6, 8]} />
          <meshStandardMaterial 
            color="#00d4ff"
            emissive="#00d4ff"
            emissiveIntensity={1}
            transparent
            opacity={0.5}
          />
        </mesh>
        
        <pointLight position={[0, 9, 0]} color="#00d4ff" intensity={3} distance={25} />
      </group>

      {/* Base glow effect */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
        <ringGeometry args={[3, 5, 32]} />
        <meshBasicMaterial 
          color="#00d4ff"
          transparent
          opacity={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Holographic company name */}
      <Billboard position={[0, 11, 0]}>
        <Text
          fontSize={1.5}
          color="#00d4ff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.08}
          outlineColor="#7b2cbf"
        >
          WELCOME
        </Text>
      </Billboard>
    </group>
  )
}

function ZoneSymbol({ section, active }) {
  // Use different cool animations for each section
  const animations = {
    erp: <ERPAnimation position={[0, 2, 0]} active={active} />,
    kmes: <KMESAnimation position={[0, 3, 0]} active={active} />,
    robotics: <RoboticsAnimation position={[0, 0.5, 0]} active={active} />,
    vision: <VisionAnimation position={[0, 2.5, 0]} active={active} />,
    vr: <VRAnimation position={[0, 2.5, 0]} active={active} />,
    embedded: (
      <group position={[0, 2, 0]}>
        <Robot3D position={[0, 0, 0]} scale={1.2} color={section.color} />
      </group>
    ),
    contact: (
      <group position={[0, 1, 0]}>
        <MiniBot position={[-1.5, 1, 0]} color="#ff3366" speed={1.2} />
        <MiniBot position={[1.5, 1.5, 0]} color="#00d4ff" speed={0.8} />
        <MiniBot position={[0, 2, 1.5]} color="#00ff88" speed={1} />
        {/* Contact hologram */}
        <ContactHologram active={active} />
      </group>
    )
  }

  return animations[section.id] || animations.erp
}

// Contact hologram animation
function ContactHologram({ active }) {
  const ref = useRef()
  
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y += 0.02
    }
  })
  
  return (
    <group ref={ref} position={[0, 2, 0]}>
      {/* Email icon */}
      <mesh>
        <boxGeometry args={[1.2, 0.8, 0.1]} />
        <meshStandardMaterial 
          color="#ff3366"
          emissive="#ff3366"
          emissiveIntensity={active ? 1 : 0.3}
          transparent
          opacity={0.7}
          wireframe
        />
      </mesh>
      <mesh position={[0, 0.2, 0.06]} rotation={[0, 0, Math.PI / 4]}>
        <planeGeometry args={[0.6, 0.05]} />
        <meshBasicMaterial color="#ff3366" />
      </mesh>
      <mesh position={[0, 0.2, 0.06]} rotation={[0, 0, -Math.PI / 4]}>
        <planeGeometry args={[0.6, 0.05]} />
        <meshBasicMaterial color="#ff3366" />
      </mesh>
      <pointLight color="#ff3366" intensity={active ? 1 : 0.3} distance={5} />
    </group>
  )
}
