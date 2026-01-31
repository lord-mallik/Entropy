import { useEffect, useRef } from 'react';
import Matter from 'matter-js';
import type { EntropyItem } from '../types';

interface PhysicsCanvasProps {
  items: EntropyItem[];
  onInteract?: (id: string) => void;
  isCollapsing?: boolean;
  onDestroy?: (id: string) => void;
  chaosMode?: boolean;
}

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    color: string;
}

const PhysicsCanvas = ({ items, onInteract, isCollapsing, onDestroy, chaosMode }: PhysicsCanvasProps) => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  
  // Storage for references
  const bodiesMap = useRef<Map<string, Matter.Body>>(new Map());
  const domRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  
  // Keep props in refs for the game loop
  const isCollapsingRef = useRef(isCollapsing);
  const onDestroyRef = useRef(onDestroy);
  const chaosModeRef = useRef(chaosMode);

  useEffect(() => { isCollapsingRef.current = isCollapsing; }, [isCollapsing]);
  useEffect(() => { onDestroyRef.current = onDestroy; }, [onDestroy]);
  useEffect(() => { chaosModeRef.current = chaosMode; }, [chaosMode]);

  // Initialize Engine
  useEffect(() => {
    if (!sceneRef.current) return;

    const Engine = Matter.Engine,
      Render = Matter.Render,
      Runner = Matter.Runner,
      Composite = Matter.Composite,
      Mouse = Matter.Mouse,
      MouseConstraint = Matter.MouseConstraint,
      Body = Matter.Body,
      Vector = Matter.Vector;

    // Create engine
    const engine = Engine.create();
    engineRef.current = engine;
    
    // Disable gravity if we want pure float, but gravity is fun. 
    // Maybe increased gravity during collapse? Handled by force.

    // Renderer (Hidden/Debug)
    const render = Render.create({
        element: sceneRef.current,
        engine: engine,
        options: {
            width: window.innerWidth,
            height: window.innerHeight,
            background: 'transparent',
            wireframes: false, 
        },
    });
    renderRef.current = render;

    // Walls
    const wallThickness = 1000;
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    const walls = [
        Matter.Bodies.rectangle(width / 2, -wallThickness/2, width * 2, wallThickness, { isStatic: true, label: 'Wall' }), 
        Matter.Bodies.rectangle(width / 2, height + wallThickness/2, width * 2, wallThickness, { isStatic: true, label: 'Wall' }), 
        Matter.Bodies.rectangle(width + wallThickness/2, height / 2, wallThickness, height * 2, { isStatic: true, label: 'Wall' }),
        Matter.Bodies.rectangle(-wallThickness/2, height / 2, wallThickness, height * 2, { isStatic: true, label: 'Wall' }),
    ];
    Composite.add(engine.world, walls);

    // Mouse Interaction
    const mouse = Mouse.create(render.canvas);
    const mouseConstraint = MouseConstraint.create(engine, {
        mouse: mouse,
        constraint: {
            stiffness: 0.1,
            render: { visible: false }
        }
    });
    
    // Fix event typing
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Matter.Events.on(mouseConstraint, 'startdrag', (event: any) => {
        const body = event.body;
        if (body && onInteract) {
            onInteract(body.label); // We used onInteract directly, assuming it propagates to parent who updates state
        }
    });

    Composite.add(engine.world, mouseConstraint);
    render.mouse = mouse; 

    // Start
    Render.run(render);
    const runner = Runner.create();
    runnerRef.current = runner;
    Runner.run(runner, engine);

    // Update Loop
    Matter.Events.on(engine, 'afterUpdate', () => {
        // Sync DOM
        bodiesMap.current.forEach((body, id) => {
            const domNode = domRefs.current.get(id);
            if (domNode) {
                const { x, y } = body.position;
                const angle = body.angle;
                domNode.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad)`;
            }
        });

        // Collapse Physics
        if (isCollapsingRef.current) {
             const center = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
             bodiesMap.current.forEach((body, id) => {
                 // Pull towards center
                 const direction = Vector.sub(center, body.position);
                 const forceMagnitude = 0.0005 * body.mass; // Strong pull
                 Body.applyForce(body, body.position, Vector.mult(Vector.normalise(direction), forceMagnitude));
                 
                 // Destroy if close
                 if (Vector.magnitude(direction) < 50 && onDestroyRef.current) {
                     // Spawn Particles
                     for(let i=0; i<20; i++) {
                         particlesRef.current.push({
                             x: body.position.x,
                             y: body.position.y,
                             vx: (Math.random() - 0.5) * 10,
                             vy: (Math.random() - 0.5) * 10,
                             life: 1.0,
                             color: '#ffffff'
                         });
                     }
                     onDestroyRef.current(id);
                 }
             });
        }
        
        // Render Particles
        const ctx = canvasRef.current?.getContext('2d');
        if (ctx) {
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            
            // Update & Draw Particles
            if (particlesRef.current.length > 0) {
               ctx.fillStyle = '#ffffff';
               for(let i = particlesRef.current.length - 1; i >= 0; i--) {
                   const p = particlesRef.current[i];
                   p.x += p.vx;
                   p.y += p.vy;
                   p.life -= 0.02;
                   
                   if (p.life <= 0) {
                       particlesRef.current.splice(i, 1);
                   } else {
                       ctx.globalAlpha = p.life;
                       ctx.beginPath();
                       ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
                       ctx.fill();
                   }
               }
               ctx.globalAlpha = 1.0;
            }
        }

        // Chaos Mode: Gravity Anomalies & Sticky Webs
        if (chaosModeRef.current) {
            // Random Gravity
            if (Math.random() < 0.01) { // 1% chance per tick
                engine.gravity.x = (Math.random() - 0.5) * 2;
                engine.gravity.y = (Math.random() - 0.5) * 2;
            }

            // Sticky Webs (Visuals + Forces)
            if (ctx) {
                ctx.lineWidth = 2;
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
                
                const bodies = Array.from(bodiesMap.current.values());
                for (let i = 0; i < bodies.length; i++) {
                    for (let j = i + 1; j < bodies.length; j++) {
                        const bodyA = bodies[i];
                        const bodyB = bodies[j];
                        const dist = Vector.magnitude(Vector.sub(bodyA.position, bodyB.position));
                        
                        // Distance check for web
                        if (dist < 300) {
                            // Draw Line
                            ctx.beginPath();
                            ctx.moveTo(bodyA.position.x, bodyA.position.y);
                            ctx.lineTo(bodyB.position.x, bodyB.position.y);
                            ctx.stroke();

                            // Apply Spring Force (Attraction)
                            if (dist > 150) {
                                const force = 0.00005 * bodyA.mass;
                                Body.applyForce(bodyA, bodyA.position, Vector.mult(Vector.normalise(Vector.sub(bodyB.position, bodyA.position)), force));
                                Body.applyForce(bodyB, bodyB.position, Vector.mult(Vector.normalise(Vector.sub(bodyA.position, bodyB.position)), force));
                            }
                        }
                    }
                }
            }
        } else {
            // Restore Gravity
            if (engine.gravity.y !== 1) {
                engine.gravity.x = 0;
                engine.gravity.y = 1;
            }
        }
    });

    // Handle Resize
    const handleResize = () => {
         render.canvas.width = window.innerWidth;
         render.canvas.height = window.innerHeight;
         if (canvasRef.current) {
             canvasRef.current.width = window.innerWidth;
             canvasRef.current.height = window.innerHeight;
         }
    };
    window.addEventListener('resize', handleResize);

    return () => {
        window.removeEventListener('resize', handleResize);
        Render.stop(render);
        Runner.stop(runner);
        if (render.canvas) render.canvas.remove();
        Engine.clear(engine);
    };
  }, []); // Run once

  // Sync Items with Bodies
  useEffect(() => {
    if (!engineRef.current) return;
    const world = engineRef.current.world;

    // Add new items
    items.forEach(item => {
        if (!bodiesMap.current.has(item.id)) {
            const width = 200; 
            const height = 100; 
            
            const x = item.x ?? Math.random() * (window.innerWidth - 400) + 200;
            const y = item.y ?? Math.random() * (window.innerHeight - 400) + 200;

            const body = Matter.Bodies.rectangle(x, y, width, height, {
                restitution: 0.5,
                friction: 0.05,
                angle: (Math.random() - 0.5) * 0.5,
                label: item.id
            });

            Matter.Composite.add(world, body);
            bodiesMap.current.set(item.id, body);
        }
    });

    // Remove old items
    const itemIds = new Set(items.map(i => i.id));
    bodiesMap.current.forEach((body, id) => {
        if (!itemIds.has(id)) {
            Matter.Composite.remove(world, body);
            bodiesMap.current.delete(id);
        }
    });

  }, [items]);

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none">
        <canvas ref={canvasRef} width={window.innerWidth} height={window.innerHeight} className="absolute inset-0 z-0 pointer-events-none" />
        <div ref={sceneRef} className="absolute inset-0 opacity-0" />
        
        {/* Black Hole Overlay */}
        {isCollapsing && (
            <div className="absolute top-1/2 left-1/2 w-0 h-0 z-0">
                <div className="absolute -translate-x-1/2 -translate-y-1/2 w-[100px] h-[100px] bg-black rounded-full shadow-[0_0_100px_50px_rgba(0,0,0,1)] animate-pulse z-0 border border-white/10" />
                 <div className="absolute -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] border border-white/20 rounded-full animate-spin [animation-duration:3s]" />
            </div>
        )}

        {/* The HTML Items */}
        <div className="absolute inset-0 z-10">
        {items.map(item => {
            const decay = item.decay || 0;
            const blurAmount = decay * 8; 
            const grayscale = decay * 100;
            const opacity = 1 - (decay * 0.3);
            const isGlitching = decay > 0.6;
            
            const displayText = item.text.split('').map(char => {
                if (Math.random() < decay * 0.5) {
                    return Math.random() > 0.5 ? '#' : Math.random() > 0.5 ? '?' : '!';
                }
                return char;
            }).join('');

            return (
            <div
                key={item.id}
                ref={el => {
                    if (el) domRefs.current.set(item.id, el);
                    else domRefs.current.delete(item.id);
                }}
                onMouseDown={() => {
                    // We need a way to pass ID up. 
                    // PhysicsCanvas doesn't have direct access here to pass to parent easily without handler prop
                    // But our mouseConstraint handles interaction physics-wise.
                    // But for "Saving" the decay, we need to click.
                    if (onInteract) onInteract(item.id);
                }}
                className={`absolute top-0 left-0 w-[200px] h-[100px] p-4 rounded shadow-lg select-none flex items-center justify-center text-center font-bold cursor-grab active:cursor-grabbing border-2 transition-colors duration-200 pointer-events-auto
                    ${isGlitching ? 'animate-pulse' : ''}
                `}
                style={{
                    willChange: 'transform',
                    marginLeft: '-100px', 
                    marginTop: '-50px',
                    filter: `blur(${blurAmount}px) grayscale(${grayscale}%)`,
                    opacity: opacity,
                    backgroundColor: `rgba(255, 255, 255, ${1 - decay * 0.2})`,
                    color: decay > 0.8 ? 'red' : 'black',
                    borderColor: decay > 0.5 ? 'red' : 'black',
                }}
            >
                <div className="pointer-events-none w-full break-words">
                    {displayText}
                </div>
            </div>
        )})}
        </div>
    </div>
  );
};

export default PhysicsCanvas;
