import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../../store/useStore'

export default function CameraController() {
  const { camera } = useThree()
  const vehiclePosition = useStore((state) => state.vehiclePosition)
  const cameraMode = useStore((state) => state.cameraMode)
  
  const targetPosition = useRef(new THREE.Vector3(15, 15, 15))
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0))
  
  // Camera settings
  const followDistance = 12
  const followHeight = 8
  const smoothness = 0.05

  useFrame((state, delta) => {
    if (cameraMode === 'follow') {
      // Calculate target camera position behind vehicle
      const vehiclePos = new THREE.Vector3(...vehiclePosition)
      
      // Offset camera position
      targetPosition.current.set(
        vehiclePos.x - 8,
        vehiclePos.y + followHeight,
        vehiclePos.z + followDistance
      )
      
      // Look at position (slightly ahead of vehicle)
      targetLookAt.current.set(
        vehiclePos.x,
        vehiclePos.y + 1,
        vehiclePos.z
      )

      // Smooth camera movement
      camera.position.lerp(targetPosition.current, smoothness)
      
      // Smooth look at
      const currentLookAt = new THREE.Vector3()
      camera.getWorldDirection(currentLookAt)
      currentLookAt.add(camera.position)
      currentLookAt.lerp(targetLookAt.current, smoothness)
      camera.lookAt(targetLookAt.current)
    }
  })

  return null
}
