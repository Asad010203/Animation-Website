import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

// Animated ERP System visualization - Data cubes and connections
export function ERPAnimation({ position = [0, 2, 0], active = false }) {
  const groupRef = useRef()
  const cubesRef = useRef([])
  const connectionsRef = useRef([])
  
  useFrame((state) => {
    if (!groupRef.current) return
    
    const time = state.clock.elapsedTime
    groupRef.current.rotation.y += 0.005
    
    // Animate cubes
    cubesRef.current.forEach((cube, i) => {
      if (cube) {
        cube.position.y = 1.5 + Math.sin(time * 2 + i) * 0.3
        cube.rotation.x += 0.01
        cube.rotation.z += 0.01
        const scale = active ? 1.2 : 1
        cube.scale.setScalar(scale + Math.sin(time * 3 + i) * 0.1)
      }
    })
  })
  
  const cubePositions = [
    [0, 0, 0],
    [1.5, 0, 0],
    [-1.5, 0, 0],
    [0.75, 0, 1.3],
    [-0.75, 0, 1.3],
    [0.75, 0, -1.3],
    [-0.75, 0, -1.3],
  ]
  
  const colors = ['#7b2cbf', '#00d4ff', '#00ff88', '#ff6b35', '#ff00ff', '#ffff00', '#00ffff']

  return (
    <group ref={groupRef} position={position}>
      {/* Central core */}
      <mesh>
        <icosahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial 
          color="#7b2cbf"
          emissive="#7b2cbf"
          emissiveIntensity={active ? 1 : 0.5}
          wireframe
        />
      </mesh>
      
      {/* Data cubes */}
      {cubePositions.map((pos, i) => (
        <Float key={i} speed={2 + i * 0.3} floatIntensity={0.5}>
          <mesh 
            ref={(el) => (cubesRef.current[i] = el)}
            position={pos}
          >
            <boxGeometry args={[0.3, 0.3, 0.3]} />
            <meshStandardMaterial 
              color={colors[i]}
              emissive={colors[i]}
              emissiveIntensity={active ? 0.8 : 0.3}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        </Float>
      ))}
      
      {/* Connection beams */}
      {cubePositions.slice(1).map((pos, i) => (
        <ConnectionBeam 
          key={i}
          start={[0, 1.5, 0]}
          end={[pos[0], 1.5, pos[2]]}
          color={colors[i + 1]}
          active={active}
        />
      ))}
      
      {/* Orbiting ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 1.5, 0]}>
        <torusGeometry args={[2.2, 0.03, 8, 64]} />
        <meshStandardMaterial 
          color="#7b2cbf"
          emissive="#7b2cbf"
          emissiveIntensity={0.5}
          transparent
          opacity={0.6}
        />
      </mesh>
    </group>
  )
}

// KMES - Knitting/Manufacturing animation
export function KMESAnimation({ position = [0, 2, 0], active = false }) {
  const groupRef = useRef()
  const spoolsRef = useRef([])
  const fabricRef = useRef()
  
  useFrame((state) => {
    if (!groupRef.current) return
    
    const time = state.clock.elapsedTime
    
    // Rotate spools
    spoolsRef.current.forEach((spool, i) => {
      if (spool) {
        spool.rotation.x += 0.05 * (active ? 2 : 1)
      }
    })
    
    // Wave fabric
    if (fabricRef.current) {
      const positions = fabricRef.current.geometry.attributes.position
      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i)
        const y = positions.getY(i)
        positions.setZ(i, Math.sin(x * 2 + time * 3) * 0.1 + Math.sin(y * 2 + time * 2) * 0.1)
      }
      positions.needsUpdate = true
    }
  })

  return (
    <group ref={groupRef} position={position}>
      {/* Yarn spools */}
      {[[-1, 0, 0], [0, 0, 0], [1, 0, 0]].map((pos, i) => (
        <group key={i} position={pos}>
          <mesh ref={(el) => (spoolsRef.current[i] = el)} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.3, 0.3, 0.4, 16]} />
            <meshStandardMaterial 
              color={['#ff6b35', '#00d4ff', '#00ff88'][i]}
              metalness={0.3}
              roughness={0.7}
            />
          </mesh>
          {/* Thread coming out */}
          <mesh position={[0, -0.5, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1, 8]} />
            <meshStandardMaterial 
              color={['#ff6b35', '#00d4ff', '#00ff88'][i]}
              emissive={['#ff6b35', '#00d4ff', '#00ff88'][i]}
              emissiveIntensity={0.3}
            />
          </mesh>
        </group>
      ))}
      
      {/* Knitting machine base */}
      <mesh position={[0, -1.2, 0]}>
        <boxGeometry args={[3, 0.3, 1]} />
        <meshStandardMaterial 
          color="#1a1a2e"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
      
      {/* Fabric output */}
      <mesh ref={fabricRef} position={[0, -2, 0.5]} rotation={[-0.3, 0, 0]}>
        <planeGeometry args={[2, 1.5, 20, 20]} />
        <meshStandardMaterial 
          color="#ff6b35"
          emissive="#ff6b35"
          emissiveIntensity={active ? 0.3 : 0.1}
          side={THREE.DoubleSide}
          wireframe={false}
        />
      </mesh>
      
      {/* Animated needles */}
      {Array.from({ length: 8 }).map((_, i) => (
        <AnimatedNeedle 
          key={i} 
          position={[-1.4 + i * 0.4, -0.8, 0]} 
          delay={i * 0.2}
          active={active}
        />
      ))}
    </group>
  )
}

function AnimatedNeedle({ position, delay, active }) {
  const ref = useRef()
  
  useFrame((state) => {
    if (ref.current) {
      const time = state.clock.elapsedTime
      ref.current.position.y = position[1] + Math.sin(time * 8 + delay) * 0.15 * (active ? 1 : 0.5)
    }
  })
  
  return (
    <mesh ref={ref} position={position}>
      <cylinderGeometry args={[0.02, 0.01, 0.4, 8]} />
      <meshStandardMaterial 
        color="#aaa"
        metalness={0.9}
        roughness={0.1}
      />
    </mesh>
  )
}

// Robotics Animation - Robotic arm
export function RoboticsAnimation({ position = [0, 0, 0], active = false }) {
  const baseRef = useRef()
  const arm1Ref = useRef()
  const arm2Ref = useRef()
  const clawRef = useRef()
  
  useFrame((state) => {
    const time = state.clock.elapsedTime
    const speed = active ? 1.5 : 0.5
    
    if (baseRef.current) {
      baseRef.current.rotation.y = Math.sin(time * speed * 0.5) * 0.8
    }
    if (arm1Ref.current) {
      arm1Ref.current.rotation.z = -0.3 + Math.sin(time * speed) * 0.3
    }
    if (arm2Ref.current) {
      arm2Ref.current.rotation.z = 0.5 + Math.sin(time * speed + 1) * 0.4
    }
    if (clawRef.current) {
      const clawOpen = 0.2 + Math.sin(time * speed * 2) * 0.1
      clawRef.current.children.forEach((child, i) => {
        child.rotation.z = i === 0 ? clawOpen : -clawOpen
      })
    }
  })

  return (
    <group position={position}>
      {/* Base platform */}
      <mesh receiveShadow position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.8, 1, 0.2, 16]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Rotating base */}
      <group ref={baseRef} position={[0, 0.3, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.4, 0.5, 0.3, 16]} />
          <meshStandardMaterial color="#0a0a0f" metalness={0.9} />
        </mesh>
        
        {/* First arm segment */}
        <group ref={arm1Ref} position={[0, 0.3, 0]}>
          <mesh castShadow position={[0, 0.6, 0]}>
            <boxGeometry args={[0.2, 1.2, 0.2]} />
            <meshStandardMaterial color="#1a1a2e" metalness={0.8} />
          </mesh>
          
          {/* Joint */}
          <mesh position={[0, 1.2, 0]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial 
              color="#00ff88"
              emissive="#00ff88"
              emissiveIntensity={active ? 1 : 0.3}
            />
          </mesh>
          
          {/* Second arm segment */}
          <group ref={arm2Ref} position={[0, 1.2, 0]}>
            <mesh castShadow position={[0.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <boxGeometry args={[0.15, 0.8, 0.15]} />
              <meshStandardMaterial color="#1a1a2e" metalness={0.8} />
            </mesh>
            
            {/* Claw */}
            <group ref={clawRef} position={[0.9, 0, 0]}>
              <mesh position={[0, 0.1, 0]} rotation={[0, 0, 0.3]}>
                <boxGeometry args={[0.3, 0.05, 0.08]} />
                <meshStandardMaterial 
                  color="#00ff88"
                  emissive="#00ff88"
                  emissiveIntensity={0.3}
                  metalness={0.9}
                />
              </mesh>
              <mesh position={[0, -0.1, 0]} rotation={[0, 0, -0.3]}>
                <boxGeometry args={[0.3, 0.05, 0.08]} />
                <meshStandardMaterial 
                  color="#00ff88"
                  emissive="#00ff88"
                  emissiveIntensity={0.3}
                  metalness={0.9}
                />
              </mesh>
            </group>
          </group>
        </group>
      </group>
      
      {/* Base glow */}
      <pointLight position={[0, 0.5, 0]} color="#00ff88" intensity={active ? 1 : 0.3} distance={5} />
    </group>
  )
}

// Computer Vision Animation - Scanning eye
export function VisionAnimation({ position = [0, 2, 0], active = false }) {
  const groupRef = useRef()
  const scanLineRef = useRef()
  const eyeRef = useRef()
  
  useFrame((state) => {
    const time = state.clock.elapsedTime
    
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.01
    }
    
    if (eyeRef.current) {
      eyeRef.current.rotation.y = Math.sin(time) * 0.5
      eyeRef.current.rotation.x = Math.sin(time * 0.7) * 0.3
    }
    
    if (scanLineRef.current) {
      scanLineRef.current.position.y = Math.sin(time * 3) * 0.8
    }
  })

  return (
    <group ref={groupRef} position={position}>
      {/* Main eye structure */}
      <group ref={eyeRef}>
        <mesh>
          <sphereGeometry args={[0.8, 32, 32]} />
          <meshStandardMaterial 
            color="#0a0a0f"
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
        
        {/* Iris */}
        <mesh position={[0, 0, 0.6]}>
          <circleGeometry args={[0.4, 32]} />
          <meshStandardMaterial 
            color="#ff00ff"
            emissive="#ff00ff"
            emissiveIntensity={active ? 1.5 : 0.5}
          />
        </mesh>
        
        {/* Pupil */}
        <mesh position={[0, 0, 0.65]}>
          <circleGeometry args={[0.15, 32]} />
          <meshStandardMaterial 
            color="#000"
          />
        </mesh>
      </group>
      
      {/* Scanning frame */}
      <mesh>
        <torusGeometry args={[1.2, 0.05, 8, 32]} />
        <meshStandardMaterial 
          color="#ff00ff"
          emissive="#ff00ff"
          emissiveIntensity={0.5}
        />
      </mesh>
      
      {/* Scan line */}
      <mesh ref={scanLineRef} position={[0, 0, 0]}>
        <planeGeometry args={[2.5, 0.05]} />
        <meshBasicMaterial 
          color="#ff00ff"
          transparent
          opacity={active ? 0.8 : 0.3}
        />
      </mesh>
      
      {/* Detection brackets */}
      {[
        [-1, 1], [1, 1], [-1, -1], [1, -1]
      ].map(([x, y], i) => (
        <group key={i} position={[x * 1.3, y * 1, 0]}>
          <mesh rotation={[0, 0, (i * Math.PI) / 2]}>
            <planeGeometry args={[0.3, 0.05]} />
            <meshBasicMaterial color="#ff00ff" />
          </mesh>
          <mesh rotation={[0, 0, (i * Math.PI) / 2 + Math.PI / 2]}>
            <planeGeometry args={[0.3, 0.05]} />
            <meshBasicMaterial color="#ff00ff" />
          </mesh>
        </group>
      ))}
      
      <pointLight color="#ff00ff" intensity={active ? 2 : 0.5} distance={8} />
    </group>
  )
}

// VR Animation - Floating headset
export function VRAnimation({ position = [0, 2, 0], active = false }) {
  const groupRef = useRef()
  const particlesRef = useRef([])
  
  useFrame((state) => {
    const time = state.clock.elapsedTime
    
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(time * 0.5) * 0.3
      groupRef.current.position.y = position[1] + Math.sin(time) * 0.2
    }
    
    particlesRef.current.forEach((p, i) => {
      if (p) {
        p.position.y += 0.02
        if (p.position.y > 3) p.position.y = 0
        p.rotation.x += 0.02
        p.rotation.y += 0.03
      }
    })
  })

  return (
    <group position={position}>
      <Float speed={3} floatIntensity={0.5}>
        <group ref={groupRef}>
          {/* VR Headset body */}
          <mesh castShadow>
            <boxGeometry args={[1, 0.5, 0.4]} />
            <meshStandardMaterial 
              color="#1a1a2e"
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
          
          {/* Visor */}
          <mesh position={[0, 0, 0.21]}>
            <boxGeometry args={[0.9, 0.4, 0.02]} />
            <meshStandardMaterial 
              color="#00ffff"
              emissive="#00ffff"
              emissiveIntensity={active ? 1 : 0.3}
              transparent
              opacity={0.7}
            />
          </mesh>
          
          {/* Side accent */}
          <mesh position={[0.51, 0, 0]}>
            <boxGeometry args={[0.02, 0.45, 0.35]} />
            <meshStandardMaterial 
              color="#00ffff"
              emissive="#00ffff"
              emissiveIntensity={0.5}
            />
          </mesh>
          <mesh position={[-0.51, 0, 0]}>
            <boxGeometry args={[0.02, 0.45, 0.35]} />
            <meshStandardMaterial 
              color="#00ffff"
              emissive="#00ffff"
              emissiveIntensity={0.5}
            />
          </mesh>
          
          {/* Strap */}
          <mesh position={[0, 0, -0.3]} rotation={[0.3, 0, 0]}>
            <torusGeometry args={[0.5, 0.03, 8, 32, Math.PI]} />
            <meshStandardMaterial color="#333" />
          </mesh>
        </group>
      </Float>
      
      {/* Floating VR particles */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh 
          key={i}
          ref={(el) => (particlesRef.current[i] = el)}
          position={[
            (Math.random() - 0.5) * 3,
            Math.random() * 3,
            (Math.random() - 0.5) * 3
          ]}
        >
          <octahedronGeometry args={[0.1]} />
          <meshStandardMaterial 
            color="#00ffff"
            emissive="#00ffff"
            emissiveIntensity={0.5}
            transparent
            opacity={0.6}
          />
        </mesh>
      ))}
      
      <pointLight color="#00ffff" intensity={active ? 1.5 : 0.5} distance={6} />
    </group>
  )
}

// Connection beam helper
function ConnectionBeam({ start, end, color, active }) {
  const ref = useRef()
  
  useFrame((state) => {
    if (ref.current) {
      ref.current.material.opacity = 0.3 + Math.sin(state.clock.elapsedTime * 5) * 0.2
    }
  })
  
  const points = [new THREE.Vector3(...start), new THREE.Vector3(...end)]
  const lineGeometry = new THREE.BufferGeometry().setFromPoints(points)
  
  return (
    <line ref={ref} geometry={lineGeometry}>
      <lineBasicMaterial 
        color={color} 
        transparent 
        opacity={active ? 0.6 : 0.3}
        linewidth={2}
      />
    </line>
  )
}
