# Scaling Simulator — Learning Guide

An interactive lab for understanding how real systems behave under load. Instead of reading about scaling, you experiment with it.

---

## What This Simulates

```
Users → Load Balancer → Servers → Database
```

Every 500ms, the engine runs one simulation tick:

1. Traffic is distributed across servers (or dumped on one if load balancer is off)
2. Each server processes what it can, queues the rest
3. If queues grow too large, latency spikes and errors appear
4. The database has its own capacity ceiling — a bottleneck that scaling servers cannot fix

---

## The Simulation Model

### Server Capacity

Each server can handle **50 requests/second** at vertical scale 1.

```
server_capacity = 50 × vertical_scale
```

So a server at scale 3 handles 150 req/s.

### Traffic Distribution

With load balancer **on**:
```
load_per_server = total_rps / num_servers
```

With load balancer **off**:
```
server_0 gets all traffic
server_1..N sit idle
```

This is why a load balancer is not optional in production — without it, horizontal scaling achieves nothing.

### Queue Buildup

When incoming load exceeds a server's capacity:
```
overflow = incoming_load - server_capacity
queue += overflow × 0.55  (per tick)
```

The queue drains when load drops below capacity:
```
queue -= server_capacity × 0.4  (per tick)
```

Queues are sticky — they take time to drain even after traffic drops.

### Latency

```
latency = 50ms
        + avg_server_queue × 10ms
        + db_queue × 6ms
```

At idle: ~50ms. Under load: can exceed 5,000ms. That's the difference between a fast app and one users abandon.

### Error Rate

Errors rise **exponentially** once queues pass a threshold:

```
if avg_queue > 60:
    error_rate += (avg_queue / 60 - 1) × 45
```

Plus a DB contribution:
```
error_rate += (db_queue / db_capacity) × 25
```

This mirrors reality: systems don't fail linearly. They hold up until they don't.

### Database Bottleneck

The database has its own capacity ceiling, independent of servers:

```
if rps > db_capacity:
    db_queue += (rps - db_capacity) × 0.5 per tick
```

Even with 8 servers at scale 5, if all requests hit a DB capped at 120 req/s, the system will still fail. This is the most important concept the simulator teaches.

### Cost Model

```
cost_per_second = (num_servers × $0.10)
                + (num_servers × (vertical_scale - 1) × $0.08)
```

Horizontal scaling costs linearly. Vertical scaling multiplies cost per server. The tradeoff is visible in real time.

---

## Controls

| Control | Range | What it does |
|---------|-------|--------------|
| Requests/sec | 1–500 | Incoming traffic load |
| Servers | 1–8 | Number of server instances |
| Server Power | 1–5× | Vertical scale multiplier |
| DB Capacity | 50–1000 rps | Database throughput ceiling |
| Load Balancer | on/off | Distribute traffic evenly |

### Quick actions
- **+/−** buttons adjust server count while the simulation is running — watch the impact instantly
- **Start / Pause** — begin or freeze the simulation (state is preserved on pause)
- **Reset** — return everything to defaults

---

## Metrics Explained

| Metric | Healthy | Degraded | Critical |
|--------|---------|----------|----------|
| Latency | < 200ms | 200–500ms | > 500ms |
| Error Rate | < 2% | 2–10% | > 10% |
| Throughput | = configured rps | slightly below | well below |
| Cost | — | — | relative to config |

The four charts show each metric over the last 60 ticks (30 seconds of real time).

---

## Learning Scenarios

Work through these in order. Each one teaches a different concept.

---

### Scenario 1 — Single Server Crash

**Goal:** See what happens when one server hits its limit.

1. Apply the **Startup** preset (1 server, 20 rps, no LB)
2. Hit **Start**
3. Observe: system is healthy, ~50ms latency
4. Drag the **RPS slider** up to 60, then 80, then 100
5. Watch the server turn amber → red, the queue grow, latency climb

**What you learn:**
Every server has a hard capacity limit. Beyond it, requests queue up. Queues cause latency. Large queues cause errors. The server doesn't crash gracefully — it degrades fast.

---

### Scenario 2 — Vertical Scaling (and its limits)

**Goal:** Understand why "just get a bigger server" only buys time.

1. From Scenario 1 (overloaded single server), increase **Server Power** to 2×, then 3×
2. System recovers
3. Now push RPS to 200, then 250, then 300
4. Increase server power to 5× — maximum vertical scale
5. Push RPS past 250 (5× capacity) and watch it fail again

**What you learn:**
Vertical scaling works — up to a point. There is always a ceiling. You cannot vertically scale forever, and the cost grows with each step. This is why horizontal scaling exists.

---

### Scenario 3 — Horizontal Scaling Success

**Goal:** See how adding servers distributes load and stabilizes the system.

1. Apply the **Traffic Spike** preset (200 rps, 2 servers, scale 1 — intentionally overloaded)
2. Hit **Start**, observe the system degrading
3. While running, click **+** to add servers one at a time
4. Watch latency drop and error rate fall with each server added
5. Find the minimum number of servers that keeps the system stable

**What you learn:**
Horizontal scaling distributes load. Each server added reduces the per-server burden. The load balancer is what makes this work — toggle it off and see all your extra servers become useless.

---

### Scenario 4 — The Hidden Bottleneck

**Goal:** Discover why scaling servers sometimes changes nothing.

1. Apply the **Black Friday** preset (400 rps, 5 servers, scale 2, DB cap 120)
2. Hit **Start**
3. Add servers — go all the way to 8
4. Increase vertical scale to 5×
5. Watch the DB warning: *"Even scaling servers won't help!"*
6. Now increase **DB Capacity** to 500 and observe the recovery

**What you learn:**
The database is a shared resource. Every request eventually hits it. When DB capacity is the ceiling, no amount of server scaling helps — the bottleneck is downstream. In real systems this is often a database, a message queue, a third-party API, or a network link. Finding the actual bottleneck is the hard part of scaling.

---

### Scenario 5 — Load Balancer Matters

**Goal:** Understand why traffic distribution is as important as capacity.

1. Set: 3 servers, scale 1, 120 rps, **load balancer OFF**
2. Hit **Start** — Server 1 is at 240% load, Servers 2 and 3 are idle
3. Turn the load balancer **on**
4. Each server now handles 40 rps — well within capacity

**What you learn:**
Capacity without distribution is wasted. A load balancer is not a performance optimization — it is the mechanism that makes horizontal scaling work at all.

---

### Scenario 6 — Cost vs. Performance Tradeoff

**Goal:** Find the most cost-efficient configuration for a given load.

1. Target: handle 150 rps reliably with no errors
2. Try these configurations and compare cost:
   - 1 server at scale 5 → $0.42/s
   - 3 servers at scale 1 → $0.30/s
   - 2 servers at scale 2 → $0.36/s
3. Which is cheapest? Which is most resilient to a spike?

**What you learn:**
Multiple configurations can handle the same load at different costs. Horizontal scaling is generally cheaper per unit of capacity, and more resilient (one server failing doesn't take down the whole system). Vertical scaling is simpler to manage but fragile and expensive at the top end.

---

## Key Concepts Summary

### Why queues matter more than CPU

A server at 100% CPU is not failing — it is busy. A server with a growing queue is failing. The queue is the leading indicator; errors are the lagging one. Watch queue length, not just CPU.

### Why recovery takes time

Once a queue builds up, it takes multiple ticks to drain even after traffic drops. This is why traffic spikes cause latency that outlasts the spike itself. Plan for recovery time, not just peak handling.

### The cascade pattern

```
traffic spike
  → server queue builds
    → latency increases
      → clients retry (making traffic worse)
        → error rate spikes
          → system enters crisis
```

This is a feedback loop. Real outages often start with a traffic spike and amplify because of retries. The simulator's error rate rising exponentially (not linearly) models this.

### Stateless vs. stateful scaling

This simulator models stateless servers — any server can handle any request. That's why horizontal scaling works here. In real systems, stateful services (sessions, caches, databases) cannot be scaled this simply. The database in this simulator is that stateful component.

---

## Running the App

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

The simulation ticks every **500ms**. Charts show the last **30 seconds** of history (60 ticks).

---

## File Structure

```
app/
├── lib/
│   └── simulationEngine.ts     # Pure simulation logic — no React, no side effects
├── store/
│   └── useSimulationStore.ts   # Zustand store — state + setInterval loop
├── components/
│   ├── ScalingSimulator.tsx    # Main layout (use client)
│   ├── ControlsPanel.tsx       # Sliders, toggles, preset buttons
│   ├── SystemDiagram.tsx       # Visual flow diagram
│   ├── ServerNode.tsx          # Individual server box
│   └── MetricsDashboard.tsx    # Stat cards + Recharts charts
└── page.tsx                    # Server component — renders ScalingSimulator
```

The simulation engine is a pure function. You can import it in isolation, write unit tests against it, or extend it without touching any UI code.
