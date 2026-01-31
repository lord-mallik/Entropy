# Entropy: The Self-Sabotaging Workspace

> "The productivity tool that fights back."
> Built for the **System Collapse** Hackathon.

## 🌪️ The Concept
Most apps try to preserve order. **Entropy** simulates the natural decay of information.
It is a physics-based workspace where your tasks are physical objects subject to the laws of digital entropy.

- **Status Quo:** Apps save everything forever.
- **Entropy:** If you ignore a task, it rots. If you ignore the system, it collapses.

## 🏛️ Technical Architecture
This project uses a **Physics-Driven Reactive Architecture**.
It moves beyond standard MVC by integrating a real-time physics simulation loop with React's state management.

### The Stack
- **View Layer**: React 19 (Component-based UI)
- **Physics Engine**: Matter.js (Rigid body physics, collision detection)
- **Rendering**: HTML5 Canvas (High-performance particle/line rendering)
- **State Management**: React Hooks (Unidirectional Data Flow)
- **Styling**: Tailwind CSS (Rapid UI development)

### Why "Physics-Driven"?
Instead of static lists, every element in the UI is a dynamic physical body.
- **The World:** A continuous simulation loop runs at 60fps.
- **The Nodes:** HTML elements are synchronized 1:1 with invisible physics bodies.
- **The Chaos:** Forces (Gravity, Magnetism, Explosions) drive the layout, not CSS Flexbox.

## ⚡ Key Features
| Mechanic | Description | Technical Implementation |
|----------|-------------|--------------------------|
| **Feedback Loops** | Decay accelerates over time. | `DecayManager` loop updates node "health" (0.0 - 1.0) |
| **Entropy Visuals** | Interface glitches and rots. | Dynamic CSS filters (`blur`, `grayscale`) + Text Corruption Algorithms |
| **Emergent Behaviour** | Gravity shifts & Sticky Webs. | Random Force vectors applied to `Matter.Body` + Dynamic `Canvas` drawing |
| **Collapse Events** | The Black Hole. | Radial Force Fields + Particle System instantiation |

## 🚀 How to Run
1. **Install Dependencies:**
   ```bash
   npm install
   ```
2. **Start Development Server:**
   ```bash
   npm run dev
   ```
3. **Build for Production:**
   ```bash
   npm run build
   ```

## 🎮 Controls
- **Drag & Drop:** Throw tasks to organize them or clear the "Decay".
- **Spawn Node:** Add more chaos to the system.
- **ENABLE CHAOS:** Activate "Gravity Anomalies" and "Sticky Webs".

---
*Built with ordered chaos by Nikhil Mallik.*
