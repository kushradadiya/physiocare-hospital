import React, { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, OrbitControls, Sparkles, Torus } from "@react-three/drei";

function SpineModel({ accent = "#14b8a6" }) {
  const groupRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * (hovered ? 0.85 : 0.35);
    }
  });

  const vertebrae = Array.from({ length: 11 }).map((_, idx) => {
    const y = (idx - 5) * 0.34;
    const zCurve = Math.sin(idx * 0.55) * 0.16;
    const scale = 1 - Math.abs(idx - 5) * 0.04;
    return { y, zCurve, scale, idx };
  });

  return (
    <group
      ref={groupRef}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      scale={hovered ? 1.07 : 1}
    >
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.35}>
        {vertebrae.map((v) => (
          <group key={v.idx} position={[0, v.y, v.zCurve]} scale={v.scale}>
            {/* Vertebral body */}
            <mesh>
              <cylinderGeometry args={[0.38, 0.4, 0.18, 20]} />
              <meshStandardMaterial
                color="#e2e8f0"
                metalness={0.3}
                roughness={0.35}
              />
            </mesh>
            {/* Glowing intervertebral disc */}
            {v.idx < 10 && (
              <mesh position={[0, 0.16, 0]}>
                <cylinderGeometry args={[0.34, 0.34, 0.08, 20]} />
                <meshStandardMaterial
                  color={accent}
                  emissive={accent}
                  emissiveIntensity={hovered ? 1.15 : 0.7}
                />
              </mesh>
            )}
            {/* Spinous process */}
            <mesh position={[0, 0, -0.36]} rotation={[0.35, 0, 0]}>
              <boxGeometry args={[0.12, 0.12, 0.38]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.35} roughness={0.4} />
            </mesh>
          </group>
        ))}
      </Float>
    </group>
  );
}

function JointMobilityModel({ accent = "#0ea5e9" }) {
  const groupRef = useRef(null);
  const lowerBoneRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * (hovered ? 0.8 : 0.3);
    }
    if (lowerBoneRef.current) {
      lowerBoneRef.current.rotation.z = Math.sin(t * 1.8) * 0.45 - 0.25;
    }
  });

  return (
    <group
      ref={groupRef}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      scale={hovered ? 1.07 : 1}
    >
      {/* Upper Femur */}
      <mesh position={[0, 0.85, 0]}>
        <capsuleGeometry args={[0.24, 1.05, 12, 24]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.25} />
      </mesh>

      {/* Joint Cartilage & ROM Ring */}
      <mesh>
        <sphereGeometry args={[0.34, 24, 24]} />
        <MeshDistortMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.75}
          distort={0.18}
          speed={2}
          roughness={0.2}
        />
      </mesh>
      <Torus args={[0.72, 0.03, 16, 64]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1} />
      </Torus>

      {/* Articulating Lower Tibia */}
      <group ref={lowerBoneRef} position={[0, 0, 0]}>
        <mesh position={[0, -0.85, 0]}>
          <capsuleGeometry args={[0.21, 1.05, 12, 24]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

function ElectroPulseModel({ accent = "#10b981" }) {
  const coreRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * (hovered ? 1.1 : 0.45);
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = t * 0.7;
      ring1Ref.current.rotation.y = t * 0.4;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.65;
      ring2Ref.current.rotation.x = Math.PI / 3;
    }
  });

  return (
    <Float speed={2.2} rotationIntensity={0.35} floatIntensity={0.45}>
      <group
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={hovered ? 1.08 : 1}
      >
        <mesh ref={coreRef}>
          <torusKnotGeometry args={[0.72, 0.22, 128, 24]} />
          <MeshDistortMaterial
            color={accent}
            emissive="#0f766e"
            emissiveIntensity={0.75}
            metalness={0.8}
            roughness={0.18}
            distort={0.26}
            speed={2.4}
          />
        </mesh>
        <Torus ref={ring1Ref} args={[1.45, 0.03, 16, 80]}>
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1} />
        </Torus>
        <Torus ref={ring2Ref} args={[1.75, 0.025, 16, 80]}>
          <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={0.9} />
        </Torus>
      </group>
    </Float>
  );
}

export function RehabAnatomy3D({ model = "spine", height = "280px" }) {
  return (
    <div style={{ width: "100%", height, cursor: "grab" }}>
      <Canvas dpr={[1, 1.6]} camera={{ position: [0, 0, 5.2], fov: 44 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.65} />
        <directionalLight position={[4, 5, 5]} intensity={1.5} />
        <pointLight position={[-4, -3, 3]} intensity={1.4} color="#14b8a6" />
        <pointLight position={[4, 2, -3]} intensity={1.1} color="#38bdf8" />
        <Sparkles count={36} scale={6} size={1.8} speed={0.4} color="#2dd4bf" opacity={0.55} />

        {model === "spine" && <SpineModel />}
        {model === "joint" && <JointMobilityModel />}
        {model === "pulse" && <ElectroPulseModel />}

        <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.75} />
      </Canvas>
    </div>
  );
}
