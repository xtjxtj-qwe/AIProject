import {worldFrame} from '../../lib/freeze';
import {LP_GROUND_HEIGHT, LP_PARKED, LP_TRAFFIC} from './layout';
import {LOWPOLY} from './theme';

const wrap = (value: number, min: number, max: number) => {
  const span = max - min;
  return ((((value - min) % span) + span) % span) + min;
};

const LowPolyCar = ({
  color,
  roof,
  position,
  yaw,
}: {
  color: string;
  roof: string;
  position: readonly [number, number, number];
  yaw: number;
}) => (
  <group position={position} rotation={[0, yaw, 0]} name="lowpoly-car">
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
      <planeGeometry args={[1.9, 3.3]} />
      <meshBasicMaterial color="#172326" transparent opacity={0.22} depthWrite={false} />
    </mesh>
    <mesh castShadow position={[0, 0.38, 0]}>
      <boxGeometry args={[1.58, 0.44, 3.05]} />
      <meshStandardMaterial color={color} flatShading roughness={0.86} metalness={0.08} />
    </mesh>
    {/* 车厢是一个四边收分棱台，侧面能看出两个明暗切面。 */}
    <mesh castShadow position={[0, 0.73, -0.18]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 1]}>
      <cylinderGeometry args={[0.42, 0.58, 0.44, 4, 1]} />
      <meshStandardMaterial color={roof} flatShading roughness={0.8} metalness={0.06} />
    </mesh>
    <mesh position={[0, 0.75, 0.58]} rotation={[0.26, 0, 0]}>
      <planeGeometry args={[1.05, 0.3]} />
      <meshStandardMaterial color="#93b3b2" flatShading roughness={0.25} metalness={0.2} />
    </mesh>
    {[1, -1].map((sideX) =>
      [1, -1].map((sideZ) => (
        <mesh
          key={`wheel-${sideX}-${sideZ}`}
          castShadow
          position={[sideX * 0.79, 0.23, sideZ * 1.0]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.23, 0.23, 0.14, 7, 1]} />
          <meshStandardMaterial color="#1c2528" flatShading roughness={0.95} />
        </mesh>
      )),
    )}
    <mesh position={[0, 0.42, 1.53]}>
      <boxGeometry args={[0.7, 0.1, 0.035]} />
      <meshStandardMaterial color="#f6da9c" emissive="#c68b3d" emissiveIntensity={1.2} flatShading />
    </mesh>
    <mesh position={[0, 0.42, -1.53]}>
      <boxGeometry args={[0.7, 0.1, 0.035]} />
      <meshStandardMaterial color="#d87361" emissive="#8d2e23" emissiveIntensity={1.0} flatShading />
    </mesh>
  </group>
);

export const LowPolyTraffic = ({frame}: {frame: number}) => {
  const t = worldFrame(frame) / 30;
  return (
    <group name="lowpoly-traffic">
      {LP_TRAFFIC.map((car) => {
        if (car.axis === 'z') {
          const z = wrap(car.start + car.speed * t, -100, 52);
          return (
            <LowPolyCar
              key={car.id}
              color={car.color}
              roof={car.roof}
              position={[car.lane, LP_GROUND_HEIGHT(car.lane, z) + 0.04, z]}
              yaw={car.speed >= 0 ? 0 : Math.PI}
            />
          );
        }
        const x = wrap(car.start + car.speed * t, -42, 42);
        return (
          <LowPolyCar
            key={car.id}
            color={car.color}
            roof={car.roof}
            position={[x, LP_GROUND_HEIGHT(x, car.lane) + 0.04, car.lane]}
            yaw={Math.PI / 2}
          />
        );
      })}
      {LP_PARKED.map((car) => (
        <LowPolyCar
          key={car.id}
          color={car.color}
          roof={car.roof}
          position={[car.x, LP_GROUND_HEIGHT(car.x, car.z) + 0.04, car.z]}
          yaw={car.yaw}
        />
      ))}
    </group>
  );
};

/** 环境里只保留极少量低多边形飞鸟；330 后停在半空。 */
export const LowPolyBirds = ({frame}: {frame: number}) => {
  const t = worldFrame(frame) / 30;
  return (
    <group name="lowpoly-birds">
      {[0, 1, 2].map((index) => {
        const angle = t * (0.22 + index * 0.03) + index * 2.1;
        return (
          <group key={`bird-${index}`} position={[Math.cos(angle) * (15 + index * 3), 14 + index * 2, -32 + Math.sin(angle) * 12]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <coneGeometry args={[0.2, 0.9, 3, 1]} />
              <meshBasicMaterial color={LOWPOLY.ink} />
            </mesh>
            <mesh position={[-0.2, 0.02, 0.1]} rotation={[0.2, 0.4, 0.5]}>
              <coneGeometry args={[0.12, 0.52, 3, 1]} />
              <meshBasicMaterial color={LOWPOLY.inkSoft} />
            </mesh>
            <mesh position={[0.2, 0.02, -0.1]} rotation={[-0.2, -0.4, -0.5]}>
              <coneGeometry args={[0.12, 0.52, 3, 1]} />
              <meshBasicMaterial color={LOWPOLY.inkSoft} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
