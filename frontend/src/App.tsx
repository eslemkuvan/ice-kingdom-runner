import { Canvas, useFrame } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Group } from 'three'
import './App.css'

type GameStatus = 'menu' | 'active' | 'game-over'
type EntityKind = 'crystal' | 'obstacle'
type ObstacleType = 'ice-block' | 'snowman' | 'frozen-rock' | 'ice-wall' | 'tree'

type Entity = {
  id: number
  kind: EntityKind
  variant?: ObstacleType
  lane: number
  z: number
}

const lanes = [-3, 0, 3]
const playerZ = 4
const playerRadius = 0.72
const obstacleRadius = 0.78
const crystalRadius = 0.5
const spawnZ = -28
const obstacleTypes: ObstacleType[] = [
  'ice-block',
  'snowman',
  'frozen-rock',
  'ice-wall',
  'tree',
]
const highScoreKey = 'ice-runner-high-score'

function clampLane(lane: number) {
  return Math.max(0, Math.min(lanes.length - 1, lane))
}

function useRunnerControls(onRestart: () => void) {
  const controlsRef = useRef({
    left: false,
    right: false,
    jump: false,
  })

  useEffect(() => {
    function setKey(event: KeyboardEvent, isPressed: boolean) {
      const key = event.key.toLowerCase()

      if (key === 'arrowleft' || key === 'a') {
        controlsRef.current.left = isPressed
        event.preventDefault()
      }

      if (key === 'arrowright' || key === 'd') {
        controlsRef.current.right = isPressed
        event.preventDefault()
      }

      if (key === ' ' || key === 'arrowup' || key === 'w') {
        controlsRef.current.jump = isPressed
        event.preventDefault()
      }

      if (isPressed && key === 'r') {
        onRestart()
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      setKey(event, true)
    }

    function handleKeyUp(event: KeyboardEvent) {
      setKey(event, false)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [onRestart])

  return controlsRef
}

function IceRunner({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y + 0.82, playerZ]}>
      <mesh castShadow>
        <capsuleGeometry args={[0.42, 0.9, 8, 18]} />
        <meshStandardMaterial color="#7dd3fc" roughness={0.22} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.68, 0]} castShadow>
        <sphereGeometry args={[0.32, 24, 24]} />
        <meshStandardMaterial color="#f8fbff" roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.95, -0.06]} castShadow>
        <coneGeometry args={[0.28, 0.52, 24]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.3} />
      </mesh>
      <mesh position={[-0.32, -0.66, 0.12]} rotation={[0, 0, 0.1]} castShadow>
        <boxGeometry args={[0.22, 0.12, 0.7]} />
        <meshStandardMaterial color="#dbeafe" roughness={0.2} metalness={0.2} />
      </mesh>
      <mesh position={[0.32, -0.66, 0.12]} rotation={[0, 0, -0.1]} castShadow>
        <boxGeometry args={[0.22, 0.12, 0.7]} />
        <meshStandardMaterial color="#dbeafe" roughness={0.2} metalness={0.2} />
      </mesh>
    </group>
  )
}

function CrystalSnowflake({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 1.05, z]} rotation={[0.4, 0.2, 0.3]}>
      <mesh castShadow>
        <octahedronGeometry args={[0.45]} />
        <meshStandardMaterial
          color="#a5f3fc"
          emissive="#0ea5e9"
          emissiveIntensity={0.45}
          roughness={0.18}
          metalness={0.25}
        />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[0.48, 0.025, 8, 24]} />
        <meshBasicMaterial color="#e0faff" transparent opacity={0.75} />
      </mesh>
    </group>
  )
}

function WinterObstacle({ entity, x }: { entity: Entity; x: number }) {
  if (entity.variant === 'snowman') {
    return (
      <group position={[x, 0.45, entity.z]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <sphereGeometry args={[0.55, 24, 24]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.95, 0]} castShadow>
          <sphereGeometry args={[0.38, 24, 24]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.22, 0.28]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <coneGeometry args={[0.1, 0.35, 16]} />
          <meshStandardMaterial color="#fb923c" roughness={0.45} />
        </mesh>
      </group>
    )
  }

  if (entity.variant === 'frozen-rock') {
    return (
      <mesh position={[x, 0.58, entity.z]} rotation={[0.2, 0.4, 0.1]} castShadow>
        <dodecahedronGeometry args={[0.75]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.65} metalness={0.08} />
      </mesh>
    )
  }

  if (entity.variant === 'ice-wall') {
    return (
      <mesh position={[x, 0.9, entity.z]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 1.8, 0.38]} />
        <meshStandardMaterial
          color="#bae6fd"
          transparent
          opacity={0.78}
          roughness={0.12}
          metalness={0.05}
        />
      </mesh>
    )
  }

  if (entity.variant === 'tree') {
    return (
      <group position={[x, 0.65, entity.z]}>
        <mesh position={[0, -0.18, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 0.7, 12]} />
          <meshStandardMaterial color="#7c4a2d" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.48, 0]} castShadow>
          <coneGeometry args={[0.78, 1.3, 18]} />
          <meshStandardMaterial color="#dcfce7" roughness={0.6} />
        </mesh>
      </group>
    )
  }

  return (
    <mesh position={[x, 0.65, entity.z]} rotation={[0.1, 0.35, 0]} castShadow>
      <boxGeometry args={[1.25, 1.25, 1.25]} />
      <meshStandardMaterial
        color="#7dd3fc"
        transparent
        opacity={0.82}
        roughness={0.1}
        metalness={0.08}
      />
    </mesh>
  )
}

function EntityModels({ entities }: { entities: Entity[] }) {
  return (
    <>
      {entities.map((entity) => {
        const x = lanes[entity.lane]

        if (entity.kind === 'crystal') {
          return <CrystalSnowflake key={entity.id} x={x} z={entity.z} />
        }

        return <WinterObstacle key={entity.id} entity={entity} x={x} />
      })}
    </>
  )
}

function IcePath() {
  return (
    <>
      <mesh position={[0, -0.05, -5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[13, 70]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.01, -5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.3, 70]} />
        <meshStandardMaterial color="#bfdbfe" roughness={0.18} metalness={0.12} />
      </mesh>
      {lanes.map((x) => (
        <mesh key={x} position={[x, 0.025, -5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.08, 64]} />
          <meshBasicMaterial color="#f8fbff" transparent opacity={0.55} />
        </mesh>
      ))}
    </>
  )
}

function IceKingdomBackdrop() {
  const mountains = [-8, -4.6, 4.6, 8]

  return (
    <>
      {mountains.map((x, index) => (
        <mesh key={x} position={[x, 2.2 + (index % 2) * 0.8, -26]}>
          <coneGeometry args={[2.7, 5 + (index % 2) * 1.2, 5]} />
          <meshStandardMaterial color={index % 2 ? '#93c5fd' : '#dbeafe'} roughness={0.7} />
        </mesh>
      ))}
      {[-5.2, 5.2].map((x) => (
        <group key={x} position={[x, 0.8, -12]}>
          <mesh castShadow>
            <coneGeometry args={[0.65, 2.3, 5]} />
            <meshStandardMaterial color="#67e8f9" transparent opacity={0.78} />
          </mesh>
          <mesh position={[0.62, -0.15, 0.2]} castShadow>
            <coneGeometry args={[0.35, 1.55, 5]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.8} />
          </mesh>
        </group>
      ))}
    </>
  )
}

function FallingSnow() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 90 }, (_, index) => ({
        id: index,
        x: Math.random() * 18 - 9,
        y: Math.random() * 8 + 1,
        z: Math.random() * -34,
        size: Math.random() * 0.035 + 0.025,
      })),
    [],
  )
  const snowRef = useRef<Group>(null)

  useFrame((_, delta) => {
    if (!snowRef.current) {
      return
    }

    snowRef.current.children.forEach((flake) => {
      flake.position.y -= delta * 1.4
      flake.position.z += delta * 2.4

      if (flake.position.y < 0.15 || flake.position.z > 7) {
        flake.position.y = Math.random() * 8 + 3
        flake.position.z = -34
      }
    })
  })

  return (
    <group ref={snowRef}>
      {flakes.map((flake) => (
        <mesh key={flake.id} position={[flake.x, flake.y, flake.z]}>
          <sphereGeometry args={[flake.size, 8, 8]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.78} />
        </mesh>
      ))}
    </group>
  )
}

function GameScene({
  status,
  restartKey,
  level,
  onScore,
  onCrystal,
  onGameOver,
  onRestart,
}: {
  status: GameStatus
  restartKey: number
  level: number
  onScore: () => void
  onCrystal: () => void
  onGameOver: () => void
  onRestart: () => void
}) {
  const controlsRef = useRunnerControls(onRestart)
  const nextEntityIdRef = useRef(1)
  const spawnTimerRef = useRef(0.75)
  const playerLaneRef = useRef(1)
  const playerXRef = useRef(lanes[1])
  const playerYRef = useRef(0)
  const jumpVelocityRef = useRef(0)
  const wasLeftPressedRef = useRef(false)
  const wasRightPressedRef = useRef(false)
  const wasJumpPressedRef = useRef(false)
  const entitiesRef = useRef<Entity[]>([])
  const [playerX, setPlayerX] = useState(lanes[1])
  const [playerY, setPlayerY] = useState(0)
  const [entities, setEntities] = useState<Entity[]>([])

  useEffect(() => {
    nextEntityIdRef.current = 1
    spawnTimerRef.current = 0.6
    playerLaneRef.current = 1
    playerXRef.current = lanes[1]
    playerYRef.current = 0
    jumpVelocityRef.current = 0
    wasLeftPressedRef.current = false
    wasRightPressedRef.current = false
    wasJumpPressedRef.current = false
    entitiesRef.current = []
    setPlayerX(lanes[1])
    setPlayerY(0)
    setEntities([])
  }, [restartKey])

  useFrame((_, delta) => {
    if (status !== 'active') {
      return
    }

    const leftPressed = controlsRef.current.left
    const rightPressed = controlsRef.current.right
    const jumpPressed = controlsRef.current.jump

    if (leftPressed && !wasLeftPressedRef.current) {
      playerLaneRef.current = clampLane(playerLaneRef.current - 1)
    }

    if (rightPressed && !wasRightPressedRef.current) {
      playerLaneRef.current = clampLane(playerLaneRef.current + 1)
    }

    if (jumpPressed && !wasJumpPressedRef.current && playerYRef.current <= 0.02) {
      jumpVelocityRef.current = 7.2
    }

    wasLeftPressedRef.current = leftPressed
    wasRightPressedRef.current = rightPressed
    wasJumpPressedRef.current = jumpPressed

    const targetX = lanes[playerLaneRef.current]
    playerXRef.current += (targetX - playerXRef.current) * Math.min(1, delta * 18)
    playerYRef.current += jumpVelocityRef.current * delta
    jumpVelocityRef.current -= 18 * delta

    if (playerYRef.current < 0) {
      playerYRef.current = 0
      jumpVelocityRef.current = 0
    }

    setPlayerX(playerXRef.current)
    setPlayerY(playerYRef.current)

    const speed = 12 + level * 1.35
    spawnTimerRef.current -= delta

    const nextEntities: Entity[] = []
    let passedObstacles = 0
    let collectedCrystals = 0
    let hitObstacle = false

    for (const entity of entitiesRef.current) {
      const movedEntity = {
        ...entity,
        z: entity.z + delta * speed,
      }
      const x = lanes[movedEntity.lane]
      const distanceX = Math.abs(x - playerXRef.current)
      const distanceZ = Math.abs(movedEntity.z - playerZ)

      if (movedEntity.kind === 'crystal') {
        const collected =
          distanceX < playerRadius + crystalRadius &&
          distanceZ < playerRadius + crystalRadius &&
          playerYRef.current < 2

        if (collected) {
          collectedCrystals += 1
          continue
        }
      } else {
        const isLowObstacle =
          movedEntity.variant === 'frozen-rock' || movedEntity.variant === 'ice-block'
        const obstacleTop = isLowObstacle ? 1.25 : 2.15
        const playerClearedObstacle = playerYRef.current > obstacleTop
        const collided =
          distanceX < playerRadius + obstacleRadius &&
          distanceZ < playerRadius + obstacleRadius &&
          !playerClearedObstacle

        if (collided) {
          hitObstacle = true
          continue
        }
      }

      if (movedEntity.z > playerZ + 3) {
        if (movedEntity.kind === 'obstacle') {
          passedObstacles += 1
        }
        continue
      }

      nextEntities.push(movedEntity)
    }

    if (spawnTimerRef.current <= 0) {
      const lane = Math.floor(Math.random() * lanes.length)
      const kind: EntityKind = Math.random() > 0.58 ? 'crystal' : 'obstacle'
      const variant =
        kind === 'obstacle'
          ? obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)]
          : undefined

      nextEntities.push({
        id: nextEntityIdRef.current,
        kind,
        variant,
        lane,
        z: spawnZ,
      })
      nextEntityIdRef.current += 1
      spawnTimerRef.current = Math.max(0.28, 0.62 - level * 0.035)
    }

    entitiesRef.current = nextEntities
    setEntities(nextEntities)

    for (let index = 0; index < passedObstacles; index += 1) {
      onScore()
    }

    for (let index = 0; index < collectedCrystals; index += 1) {
      onCrystal()
    }

    if (hitObstacle) {
      onGameOver()
    }
  })

  return (
    <>
      <ambientLight intensity={0.58} />
      <directionalLight
        castShadow
        position={[4, 8, 6]}
        intensity={1.9}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[0, 5, -16]} color="#bae6fd" intensity={2.1} />
      <IcePath />
      <IceKingdomBackdrop />
      <FallingSnow />
      <IceRunner x={playerX} y={playerY} />
      <EntityModels entities={entities} />
    </>
  )
}

export default function App() {
  const [score, setScore] = useState(0)
  const [crystals, setCrystals] = useState(0)
  const [highScore, setHighScore] = useState(() => {
    const savedHighScore = window.localStorage.getItem(highScoreKey)

    return savedHighScore ? Number(savedHighScore) : 0
  })
  const [status, setStatus] = useState<GameStatus>('menu')
  const [restartKey, setRestartKey] = useState(0)
  const level = Math.floor(score / 35) + 1
  const camera = useMemo(
    () => ({
      position: [0, 7.2, 11.5] as [number, number, number],
      rotation: [-0.58, 0, 0] as [number, number, number],
      fov: 48,
    }),
    [],
  )

  const startGame = useCallback(() => {
    setScore(0)
    setCrystals(0)
    setStatus('active')
    setRestartKey((currentKey) => currentKey + 1)
  }, [])

  const finishGame = useCallback(() => {
    setStatus('game-over')
  }, [])

  useEffect(() => {
    if (score <= highScore) {
      return
    }

    setHighScore(score)
    window.localStorage.setItem(highScoreKey, String(score))
  }, [highScore, score])

  return (
    <main className="app-shell">
      <section className="scene-panel" aria-label="Frozen endless runner game">
        <Canvas camera={camera} shadows>
          <color attach="background" args={['#071b33']} />
          <fog attach="fog" args={['#071b33', 18, 48]} />
          <GameScene
            status={status}
            restartKey={restartKey}
            level={level}
            onScore={() => setScore((currentScore) => currentScore + 2)}
            onCrystal={() => {
              setCrystals((currentCrystals) => currentCrystals + 1)
              setScore((currentScore) => currentScore + 10)
            }}
            onGameOver={finishGame}
            onRestart={startGame}
          />
        </Canvas>

        {status !== 'menu' && (
          <>
            <div className="game-overlay">
              <div>
                <p className="label">Score</p>
                <strong>{score}</strong>
              </div>
              <div>
                <p className="label">Crystals</p>
                <strong>{crystals}</strong>
              </div>
              <div>
                <p className="label">Best</p>
                <strong>{highScore}</strong>
              </div>
              <div>
                <p className="label">Speed</p>
                <strong>{level}</strong>
              </div>
              <div>
                <p className="label">Status</p>
                <strong>{status === 'active' ? 'Running' : 'Game Over'}</strong>
              </div>
            </div>

            <button type="button" className="quick-restart" onClick={startGame}>
              Restart
            </button>
          </>
        )}

        {status === 'menu' && (
          <div className="welcome-panel" role="dialog" aria-labelledby="welcome-title">
            <p className="eyebrow">Ice Kingdom Runner</p>
            <h1 id="welcome-title">Welcome to the frozen run</h1>
            <p>
              Run through the ice kingdom, switch lanes, jump over frozen
              obstacles, and collect crystal snowflakes for points.
            </p>
            <strong className="best-score">Best score: {highScore}</strong>
            <div className="legend">
              <span className="good">Crystal snowflake: +10</span>
              <span className="bad">Obstacle hit: game over</span>
            </div>
            <div className="control-hints" aria-label="Controls">
              <span>A / Left</span>
              <span>D / Right</span>
              <span>W / Up / Space</span>
            </div>
            <button type="button" onClick={startGame}>
              Start
            </button>
          </div>
        )}

        {status === 'game-over' && (
          <div className="restart-panel" role="alert">
            <p className="eyebrow">Final score: {score}</p>
            <h1>Game Over</h1>
            <p>
              {score >= highScore
                ? 'New best score. Try to push it even higher.'
                : `Best score is ${highScore}. Try to beat it next run.`}
            </p>
            <button type="button" onClick={startGame}>
              Restart
            </button>
          </div>
        )}
      </section>
    </main>
  )
}
