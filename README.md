# ScaleLab

An interactive simulator for understanding how real systems behave under load. Instead of reading about scaling, you experiment with it.

## What It Simulates

```
Users → Load Balancer → Servers → Database
```

Adjust traffic, server count, vertical scale, and database capacity — then watch latency, error rate, throughput, and cost respond in real time.

## Key Concepts Covered

- **Horizontal vs. vertical scaling** — add servers or increase server power
- **Load balancing** — see why extra servers are useless without traffic distribution
- **Database bottlenecks** — discover why scaling servers sometimes changes nothing
- **Queue dynamics** — understand why latency outlasts a traffic spike
- **Cost tradeoffs** — find the cheapest config that handles a given load

## Getting Started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

The simulation ticks every **500ms**. Charts show the last **30 seconds** of history.

## Tech Stack

- [Next.js](https://nextjs.org) 16
- [Zustand](https://zustand-demo.pmnd.rs) — simulation state
- [Recharts](https://recharts.org) — live metric charts
- [Tailwind CSS](https://tailwindcss.com) v4

## Project Structure

```
app/
├── lib/simulationEngine.ts     # Pure simulation logic
├── store/useSimulationStore.ts # Zustand store + tick loop
├── components/
│   ├── ScalingSimulator.tsx    # Main layout
│   ├── ControlsPanel.tsx       # Sliders, toggles, presets
│   ├── SystemDiagram.tsx       # Visual flow diagram
│   ├── ServerNode.tsx          # Individual server box
│   └── MetricsDashboard.tsx    # Stat cards + charts
└── page.tsx
```

See [`simulation.md`](./simulation.md) for a full breakdown of the simulation model and guided learning scenarios.
