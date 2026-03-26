export const BASE_SERVER_CAPACITY = 50 // req/s per server at vertical scale 1
export const BASE_LATENCY_MS = 50
export const QUEUE_DELAY_MS = 10     // ms added per req in server queue
export const DB_DELAY_MS = 6         // ms added per req in db queue
export const COST_PER_SERVER = 0.10  // $/s
export const COST_PER_SCALE_UNIT = 0.08 // extra $/s per scale point above 1, per server

export type ServerStatus = 'healthy' | 'stressed' | 'overloaded'

export interface ServerState {
  id: number
  cpuUsage: number
  activeRequests: number
  queueLength: number
  status: ServerStatus
}

export interface MetricsPoint {
  tick: number
  latency: number
  throughput: number
  errorRate: number
  cost: number
}

export interface SimulationConfig {
  rps: number
  numServers: number
  verticalScale: number    // 1–5
  loadBalancerEnabled: boolean
  dbCapacity: number       // max req/s the DB can handle
}

export interface TickResult {
  servers: ServerState[]
  dbQueueLength: number
  metrics: MetricsPoint
}

export function simulateTick(
  config: SimulationConfig,
  prevServers: ServerState[],
  tick: number,
  prevDbQueue: number,
): TickResult {
  const { rps, numServers, verticalScale, loadBalancerEnabled, dbCapacity } = config
  const serverCapacity = BASE_SERVER_CAPACITY * verticalScale

  const servers: ServerState[] = Array.from({ length: numServers }, (_, i) => {
    // With load balancer: distribute evenly. Without: all to server 0.
    const incomingLoad = loadBalancerEnabled ? rps / numServers : i === 0 ? rps : 0

    const prevQueue = prevServers[i]?.queueLength ?? 0

    let cpuUsage: number
    let activeRequests: number
    let queueLength: number

    if (incomingLoad <= serverCapacity) {
      activeRequests = incomingLoad
      cpuUsage = serverCapacity > 0 ? (incomingLoad / serverCapacity) * 100 : 0
      // Drain previous queue at 40% of capacity per tick
      queueLength = Math.max(0, prevQueue - serverCapacity * 0.4)
    } else {
      activeRequests = serverCapacity
      cpuUsage = 100
      const overflow = incomingLoad - serverCapacity
      queueLength = prevQueue + overflow * 0.55
    }

    queueLength = Math.min(queueLength, 2000)

    const status: ServerStatus =
      cpuUsage >= 95 || queueLength > 25 ? 'overloaded'
      : cpuUsage >= 65 ? 'stressed'
      : 'healthy'

    return { id: i, cpuUsage, activeRequests, queueLength, status }
  })

  // DB bottleneck: queue builds if rps exceeds db capacity
  const dbOverflow = Math.max(0, rps - dbCapacity)
  const dbQueueLength = Math.min(prevDbQueue + dbOverflow * 0.5 - Math.min(dbCapacity * 0.3, prevDbQueue), 5000)
  const dbQueue = Math.max(0, Math.round(dbQueueLength))

  // Average server queue depth
  const avgQueue = servers.reduce((s, sv) => s + sv.queueLength, 0) / numServers

  // Latency = base + server queue contribution + db queue contribution
  const latency = BASE_LATENCY_MS + avgQueue * QUEUE_DELAY_MS + dbQueue * DB_DELAY_MS

  // Throughput: total requests actually processed this tick
  const throughput = loadBalancerEnabled
    ? servers.reduce((s, sv) => s + sv.activeRequests, 0)
    : Math.min(rps, serverCapacity)

  // Error rate: rises exponentially when queues overflow
  const serverOverloadRatio = avgQueue > 0 ? avgQueue / 60 : 0
  const dbOverloadRatio = dbCapacity > 0 ? dbQueue / dbCapacity : 0
  const errorRate = Math.min(
    100,
    Math.max(0,
      (serverOverloadRatio > 1 ? (serverOverloadRatio - 1) * 45 : 0) +
      dbOverloadRatio * 25
    )
  )

  const cost = numServers * COST_PER_SERVER + numServers * (verticalScale - 1) * COST_PER_SCALE_UNIT

  return {
    servers,
    dbQueueLength: dbQueue,
    metrics: {
      tick,
      latency: Math.round(latency),
      throughput: Math.round(throughput),
      errorRate: Math.round(errorRate * 10) / 10,
      cost: Math.round(cost * 1000) / 1000,
    },
  }
}
