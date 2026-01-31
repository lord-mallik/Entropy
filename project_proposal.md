# Hackathon Project Proposal: "Entropy - The Self-Sabotaging Workspace"

## 1. Requirement Analysis
**Theme:** "System Collapse" (Controlled instability, emergent behavior).
**Goal:** Build a system that gets *more interesting* as it breaks/instabilizes.
**Constraints:** 72 hours, Web/Software only.
**Winning Criteria:** Surprise factor ("I didn't expect it to do that"), Aesthetics, Concept Depth.

## 2. The Winning Concept: "Entropy"
**Tagline:** *The productivity tool that fights back.*

**The Pitch:**
Most apps try to preserve order. "Entropy" simulates the natural decay of information. It is a spatial task manager/note-taking app where your data is subject to the laws of digital physics and bit-rot. It doesn't just store your tasks; it metabolizes them.

**Why it wins:**
- **Visuals:** Uses `Matter.js` for physics, meaning the interface feels "alive" and unpredictable.
- **Theme Fit:** It directly addresses "Entropy Visuals" and "Adaptive Rules".
- **Humor/Relatability:** Everyone searches for the perfect productivity tool. One that "dies" if you ignore it is a powerful metaphor.

## 3. Core Mechanics (The "Controlled Collapse")

### Mechanic A: Gravitational Priority (Physics)
Items on the canvas aren't static.
- **High Priority** items are "heavy" and sink to the bottom center.
- **Low Priority** items are light and float/drift away.
- **Interaction:** You can fling items. If they hit others with enough velocity, they might shatter (split a complex task into smaller chunks) or merge (clump into a "Cluster").

### Mechanic B: Digital Decay (Entropy Visuals)
Information degrades if not interacted with.
- **Stage 1 (Fresh):** Crisp text, bright colors.
- **Stage 2 (Stale):** Text blurs (CSS filters), colors desaturate.
- **Stage 3 (Rotting):** Letters start scrambling (e.g., "Meeting" -> "M##t1ng").
- **Stage 4 (Dust):** The item physically disintegrates into particles and disappears.
*To save an item, you must "refresh" it by shaking it or clicking it.*

### Mechanic C: System Collapse (Event)
When the "Chaos Meter" (aggregating total decay) fills up:
- **The Event:** A "Black Hole" forms in the center of the screen.
- **The Result:** All loose/decayed tasks are sucked in and destroyed. Only "Anchored" (completed/safe) items survive.
- **The Rebirth:** The system resets to a clean state, with a "fossil record" of what was lost generated as an abstract art piece background.

## 4. Technical Implementation Plan

### Tech Stack
- **Framework:** React + Vite (Fast development).
- **Language:** TypeScript (Type safety helps when coding "controlled" chaos).
- **Physics Engine:** `Matter.js` (Robust 2D physics for the UI).
- **Styling:** Tailwind CSS (Rapid UI) + Framer Motion (Animations).
- **Visuals:** HTML5 Canvas (for particle effects/decay overlays).

### Feature Roadmap (72 Hours Scope)
1.  **Phase 1: The Stable State**
    - Set up React + Matter.js World.
    - Create "Node" component (Task card) that creates a physics body.
    - Drag & Drop interaction.

2.  **Phase 2: The Instability**
    - Implement "Decay Timer" for each node.
    - Add visual glitch shaders/CSS effects based on decay level.
    - Add "Gravity" rules (heavy tasks fall).

3.  **Phase 3: The Collapse**
    - Implement the "Black Hole" or "Supernova" event.
    - Add the "Particle" system for when tasks are destroyed.

## 5. Judging & Presentation Strategy
- **The Demo:** Start with a clean, orderly board. Speed up time (dev tool integration) to show the decay. Fling a task into a pile and watch it topple. Let the black hole eat the screen.
- **The Twist:** Show that the "destruction" actually helps—it declutters the workspace, leaving only what matters.
