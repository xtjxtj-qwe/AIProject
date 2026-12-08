import {useMemo} from 'react';
import {BIRDS, BUILDINGS, CARS, CROWD, RAIN_SEEDS} from '../data/crowd';
import {worldFrame} from '../lib/freeze';
import {FPS} from '../lib/timeline';
import {PLACEHOLDER} from '../theme/tokens';
import {AgentFigure} from './AgentFigure';

/**
 * 城市场景：全部动画只读 worldFrame。
 * 归零之后 worldFrame 停在 330 → 人群、车、鸟、雨滴同时定住，不需要额外的“冻结开关”。
 */
export const CityWorld = ({frame}: {frame: number}) => {
  const t = worldFrame(frame);

  return (
    <group name="city-world">
      {/* 地面与街道 */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[180, 180]} />
        <meshStandardMaterial color={PLACEHOLDER.ground} roughness={0.97} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[120, 11]} />
        <meshStandardMaterial color={PLACEHOLDER.street} roughness={0.92} />
      </mesh>

      {/* 建筑：只做体块，不做细节；风格阶段整体替换 */}
      {BUILDINGS.map((building, index) => (
        <mesh
          key={`building-${index}`}
          castShadow
          receiveShadow
          position={[building.x, building.height / 2, building.z]}
        >
          <boxGeometry args={[building.width, building.height, building.depth]} />
          <meshStandardMaterial
            color={`hsl(212, 14%, ${Math.round(15 + building.tone * 30)}%)`}
            emissive="#0d141c"
            emissiveIntensity={0.6}
            roughness={0.9}
            metalness={0.05}
          />
        </mesh>
      ))}

      {/* 群演 */}
      {CROWD.map((spec) => (
        <AgentFigure key={spec.id} spec={spec} frame={frame} />
      ))}

      {/* 车辆 */}
      {CARS.map((car) => {
        const raw = car.offset * 60 + (t / FPS) * car.speed;
        const x = (((raw % 60) + 60) % 60) - 30;
        return (
          <group key={car.id} position={[x, car.y, car.z]}>
            <mesh castShadow>
              <boxGeometry args={[1.9, 0.55, 0.95]} />
              <meshStandardMaterial color={car.color} roughness={0.55} metalness={0.25} />
            </mesh>
            <mesh position={[0, 0.02, car.speed > 0 ? 0.48 : -0.48]}>
              <boxGeometry args={[0.35, 0.12, 0.04]} />
              <meshStandardMaterial color="#f2e6c8" emissive="#f2e6c8" emissiveIntensity={1.4} />
            </mesh>
          </group>
        );
      })}

      {/* 飞鸟：椭圆轨迹，冻结时停在各自的相位 */}
      {BIRDS.map((bird) => {
        const angle = bird.phase + (t / FPS) * bird.speed * Math.PI * 2 * 8;
        return (
          <mesh
            key={bird.id}
            position={[Math.cos(angle) * bird.radius, bird.height + Math.sin(angle * 2) * 1.2, Math.sin(angle) * bird.radius]}
            rotation={[0, -angle, Math.sin(angle * 4) * 0.35]}
          >
            <coneGeometry args={[0.12, 0.5, 3]} />
            <meshStandardMaterial color="#3d4852" roughness={1} />
          </mesh>
        );
      })}

      <Rain frame={frame} />
    </group>
  );
};

/** 雨滴：闭式计算位置，世界时钟一停就悬在空中。 */
const Rain = ({frame}: {frame: number}) => {
  const t = worldFrame(frame);
  const positions = useMemo(() => {
    const array = new Float32Array(RAIN_SEEDS.length * 3);
    RAIN_SEEDS.forEach((seed, index) => {
      const x = -16 + ((seed * 37) % 320) / 10;
      const z = -7 + ((seed * 53) % 160) / 10;
      const start = ((seed * 29) % 150) / 10;
      const speed = 5.5 + (seed % 6) * 0.9;
      const fall = (t / FPS) * speed;
      const y = ((((start - fall) % 15) + 15) % 15) + 0.4;
      array[index * 3] = x;
      array[index * 3 + 1] = y;
      array[index * 3 + 2] = z;
    });
    return array;
  }, [t]);

  return (
    <points>
      <bufferGeometry key={t}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#9db6cc" size={0.045} sizeAttenuation transparent opacity={0.5} />
    </points>
  );
};
