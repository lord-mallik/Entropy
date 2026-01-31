import { useState, useEffect } from 'react';
import PhysicsCanvas from './components/PhysicsCanvas';
import type { EntropyItem } from './types';

function App() {
  const [items, setItems] = useState<EntropyItem[]>([
    { id: '1', text: 'System Implementation', decay: 0 },
    { id: '2', text: 'Verify Physics', decay: 0.1 },
    { id: '3', text: 'Entropy Decay', decay: 0.3 },
    { id: '4', text: 'Critical Failure', decay: 0.8 },
  ]);
  const [isCollapsing, setIsCollapsing] = useState(false);
  const [chaosMode, setChaosMode] = useState(false);

  const addItem = () => {
    const id = Math.random().toString(36).substring(2, 9);
    setItems(prev => [
        ...prev, 
        { 
            id, 
            text: 'New Instance', 
            decay: 0 
        }
    ]);
  };

  const handleInteract = (id: string) => {
    if (isCollapsing) return; // No saving them now
    setItems(prev => prev.map(item => 
        item.id === id ? { ...item, decay: 0 } : item
    ));
  };
  
  const handleDestroy = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  // Decay System
  useEffect(() => {
    if (items.length === 0 && isCollapsing) {
        // Reset after collapse
        setTimeout(() => setIsCollapsing(false), 2000);
        setTimeout(() => {
            setItems([ { id: 'new-1', text: 'System Rebooted', decay: 0 }]);
        }, 2500);
        return;
    }

    const interval = setInterval(() => {
        setItems(prev => prev.map(item => {
            const decayRate = 0.002; 
            const newDecay = Math.min(1, item.decay + decayRate);
            return { ...item, decay: newDecay };
        }));
        
        // Check for collapse condition
        const avgDecay = items.reduce((sum, i) => sum + i.decay, 0) / (items.length || 1);
        if (avgDecay > 0.8 && items.length > 0) {
            setIsCollapsing(true);
        }
    }, 100);

    return () => clearInterval(interval);
  }, [items.length, isCollapsing]); // Check deps carefully

  return (
    <div className="relative w-full h-full bg-[#0d0d0d] overflow-hidden">
      {/* UI Overlay */}
      <div className="absolute top-4 left-4 z-10 p-4 pointer-events-none select-none">
        <h1 className="text-4xl font-bold text-white opacity-80 mix-blend-difference tracking-tighter">ENTROPY</h1>
        <p className="text-white/50 font-mono text-sm mt-1 tracking-widest uppercase">
            System Stability: {isCollapsing ? 'CRITICAL FAILURE' : Math.round((1 - (items.reduce((sum, i) => sum + i.decay, 0) / (items.length || 1))) * 100)}%
        </p>
      </div>

       <div className="absolute bottom-6 right-6 z-10 flex gap-4">
          <button 
             onClick={() => setChaosMode(prev => !prev)}
             className={`px-6 py-3 border rounded-full transition-all active:scale-95 cursor-pointer backdrop-blur-md
                ${chaosMode 
                    ? 'bg-red-500/20 border-red-500 text-red-100 shadow-[0_0_20px_rgba(239,68,68,0.5)]' 
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/20'}
             `}
          >
            {chaosMode ? 'DISABLE CHAOS' : 'ENABLE CHAOS'}
          </button>

          <button 
            onClick={addItem}
            className="px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full hover:bg-white/20 transition-all active:scale-95 cursor-pointer"
          >
            Spawn Node
          </button>
       </div>
      
      {/* Physics World */}
      <PhysicsCanvas 
        items={items} 
        onInteract={handleInteract} 
        isCollapsing={isCollapsing}
        onDestroy={handleDestroy}
        chaosMode={chaosMode}
      />
    </div>
  );
}

export default App;
