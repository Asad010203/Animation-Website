import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useKeyboardControls } from '@react-three/drei'
import * as THREE from 'three'
import { useStore } from '../../store/useStore'

export default function Vehicle() {
  const groupRef = useRef()
  const meshRef = useRef()
  
  const [subscribeKeys, getKeys] = useKeyboardControls()
  const setVehiclePosition = useStore((state) => state.setVehiclePosition)
  
  // Vehicle parameters
  const maxSpeed = 0.4
  const acceleration = 0.02
  const turnSpeed = 0.05
  const damping = 0.95
  const boostMultiplier = 1.8
  
  const velocity = useRef(new THREE.Vector3())
  const rotation = useRef(0)
  const position = useRef(new THREE.Vector3(0, 0.5, 0))
  
  // Wheel animation refs
  const wheelRefs = useRef([])
  const wheelRotation = useRef(0)

  useFrame((state, delta) => {
    if (!groupRef.current) return

    const { forward, backward, left, right, boost } = getKeys()
    
    // Calculate acceleration
    let accel = 0
    if (forward) accel = acceleration * (boost ? boostMultiplier : 1)
    if (backward) accel = -acceleration * 0.6

    // Calculate turning
    if (left) rotation.current += turnSpeed
    if (right) rotation.current -= turnSpeed

    // Update velocity
    const direction = new THREE.Vector3(
      Math.sin(rotation.current),
      0,
      Math.cos(rotation.current)
    )
    
    velocity.current.add(direction.multiplyScalar(accel))
    velocity.current.multiplyScalar(damping)

    // Clamp speed
    const speed = velocity.current.length()
    if (speed > maxSpeed * (boost ? boostMultiplier : 1)) {
      velocity.current.normalize().multiplyScalar(maxSpeed * (boost ? boostMultiplier : 1))
    }

    // Apply movement
    position.current.x += velocity.current.x
    position.current.z += velocity.current.z

    // Boundary check
    const boundary = 60
    position.current.x = Math.max(-boundary, Math.min(boundary, position.current.x))
    position.current.z = Math.max(-boundary, Math.min(boundary, position.current.z))

    // Update group position and rotation
    groupRef.current.position.copy(position.current)
    groupRef.current.rotation.y = rotation.current

    // Tilt on turn
    if (meshRef.current) {
      const tilt = (left ? 1 : 0) - (right ? 1 : 0)
      meshRef.current.rotation.z = THREE.MathUtils.lerp(
        meshRef.current.rotation.z,
        tilt * 0.1,
        0.1
      )
    }

    // Wheel rotation animation
    wheelRotation.current += speed * 5
    wheelRefs.current.forEach((wheel) => {
      if (wheel) wheel.rotation.x = wheelRotation.current
    })

    // Update store
    setVehiclePosition([position.current.x, position.current.y, position.current.z])
  })

  return (
    <group ref={groupRef} position={[0, 0.5, 0]}>
      <group ref={meshRef}>
        {/* Robot Vehicle Body */}
        <RobotVehicle wheelRefs={wheelRefs} />
        
        {/* Glowing indicator above vehicle - makes it easy to see */}
        <mesh position={[0, 3, 0]}>
          <sphereGeometry args={[0.5, 16, 16]} />
          <meshStandardMaterial 
            color="#ff0000" 
            emissive="#ff0000" 
            emissiveIntensity={3}
          />
        </mesh>
        <pointLight position={[0, 3, 0]} color="#ff0000" intensity={5} distance={20} />
      </group>
    </group>
  )
}

function RobotVehicle({ wheelRefs }) {
  return (
    <group>
      {/* Main body - futuristic robot chassis */}
      <mesh castShadow receiveShadow position={[0, 0.3, 0]}>
        <boxGeometry args={[1.2, 0.4, 2]} />
        <meshStandardMaterial 
          color="#1a1a2e" 
          metalness={0.8} 
          roughness={0.2}
        />
      </mesh>

      {/* Top cabin */}
      <mesh castShadow position={[0, 0.6, -0.2]}>
        <boxGeometry args={[0.8, 0.3, 0.8]} />
        <meshStandardMaterial 
          color="#0a0a0f" 
          metalness={0.9} 
          roughness={0.1}
        />
      </mesh>

      {/* Windshield */}
      <mesh position={[0, 0.6, 0.3]}>
        <boxGeometry args={[0.7, 0.25, 0.05]} />
        <meshStandardMaterial 
          color="#00d4ff" 
          metalness={0.5} 
          roughness={0}
          transparent
          opacity={0.6}
          emissive="#00d4ff"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Front lights */}
      <mesh position={[0.4, 0.3, 1]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial 
          color="#00d4ff" 
          emissive="#00d4ff" 
          emissiveIntensity={2}
        />
      </mesh>
      <mesh position={[-0.4, 0.3, 1]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial 
          color="#00d4ff" 
          emissive="#00d4ff" 
          emissiveIntensity={2}
        />
      </mesh>

      {/* Rear lights */}
      <mesh position={[0.4, 0.3, -1]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial 
          color="#ff3366" 
          emissive="#ff3366" 
          emissiveIntensity={2}
        />
      </mesh>
      <mesh position={[-0.4, 0.3, -1]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial 
          color="#ff3366" 
          emissive="#ff3366" 
          emissiveIntensity={2}
        />
      </mesh>

      {/* Accent strips */}
      <mesh position={[0.6, 0.3, 0]}>
        <boxGeometry args={[0.02, 0.1, 1.8]} />
        <meshStandardMaterial 
          color="#7b2cbf" 
          emissive="#7b2cbf" 
          emissiveIntensity={1}
        />
      </mesh>
      <mesh position={[-0.6, 0.3, 0]}>
        <boxGeometry args={[0.02, 0.1, 1.8]} />
        <meshStandardMaterial 
          color="#7b2cbf" 
          emissive="#7b2cbf" 
          emissiveIntensity={1}
        />
      </mesh>

      {/* Wheels */}
      {[
        [0.5, 0, 0.7],   // Front right
        [-0.5, 0, 0.7],  // Front left
        [0.5, 0, -0.7],  // Rear right
        [-0.5, 0, -0.7], // Rear left
      ].map((pos, i) => (
        <group key={i} position={pos}>
          <mesh 
            ref={(el) => (wheelRefs.current[i] = el)} 
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.2, 0.2, 0.15, 16]} />
            <meshStandardMaterial 
              color="#333" 
              metalness={0.5} 
              roughness={0.5}
            />
          </mesh>
          {/* Wheel rim */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.12, 0.12, 0.16, 8]} />
            <meshStandardMaterial 
              color="#00d4ff" 
              metalness={0.9} 
              roughness={0.1}
              emissive="#00d4ff"
              emissiveIntensity={0.3}
            />
          </mesh>
        </group>
      ))}

      {/* Antenna */}
      <mesh position={[0, 0.9, -0.5]}>
        <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
        <meshStandardMaterial color="#666" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 1.05, -0.5]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial 
          color="#ff3366" 
          emissive="#ff3366" 
          emissiveIntensity={2}
        />
      </mesh>

      {/* Point light for vehicle glow */}
      <pointLight position={[0, 0.5, 1]} color="#00d4ff" intensity={0.5} distance={5} />
    </group>
  )
}
