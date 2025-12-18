import { useEffect, useState, useRef } from "react";
import { useCaveGame } from "@/lib/stores/useCaveGame";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
}

function ParticleEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>();
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const colors = ["#ffd700", "#ffb700", "#ff9500", "#ffffff", "#87ceeb", "#ffc0cb"];
    
    const createParticle = (): Particle => ({
      x: Math.random() * canvas.width,
      y: canvas.height + 10,
      vx: (Math.random() - 0.5) * 2,
      vy: -Math.random() * 3 - 1,
      size: Math.random() * 6 + 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      life: Math.random() * 200 + 100,
    });
    
    for (let i = 0; i < 100; i++) {
      const p = createParticle();
      p.y = Math.random() * canvas.height;
      particlesRef.current.push(p);
    }
    
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (particlesRef.current.length < 150 && Math.random() < 0.3) {
        particlesRef.current.push(createParticle());
      }
      
      particlesRef.current = particlesRef.current.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.01;
        p.life--;
        p.alpha = p.life / 200;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
        
        return p.life > 0 && p.y > -10;
      });
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);
  
  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}

export function VictoryScreen() {
  const { phase, restartGame } = useCaveGame();
  const [showText, setShowText] = useState(false);
  const [showSubtext, setShowSubtext] = useState(false);
  const [showButton, setShowButton] = useState(false);
  
  useEffect(() => {
    if (phase === "victory") {
      setTimeout(() => setShowText(true), 1000);
      setTimeout(() => setShowSubtext(true), 2500);
      setTimeout(() => setShowButton(true), 4000);
    }
  }, [phase]);
  
  if (phase !== "victory") return null;
  
  return (
    <div className="absolute inset-0 bg-gradient-to-b from-gray-900 via-purple-900/30 to-black flex flex-col items-center justify-center overflow-hidden">
      <ParticleEffect />
      
      <div className="absolute inset-0 flex items-center justify-center">
        <div 
          className="w-64 h-64 rounded-full blur-3xl"
          style={{
            background: "radial-gradient(circle, rgba(255,215,0,0.3) 0%, rgba(255,183,0,0.1) 50%, transparent 70%)",
            animation: "pulse 3s ease-in-out infinite",
          }}
        />
      </div>
      
      <div className="relative z-10 text-center px-4">
        <div
          className={`transition-all duration-2000 ${
            showText 
              ? 'opacity-100 transform translate-y-0' 
              : 'opacity-0 transform translate-y-10'
          }`}
        >
          <h1 
            className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-yellow-100 to-yellow-300 mb-8"
            style={{
              textShadow: "0 0 40px rgba(255,215,0,0.5), 0 0 80px rgba(255,215,0,0.3)",
              fontFamily: "'Georgia', serif",
            }}
          >
            З днем народження, Аня!
          </h1>
        </div>
        
        <div
          className={`transition-all duration-1000 delay-500 ${
            showSubtext 
              ? 'opacity-100 transform translate-y-0' 
              : 'opacity-0 transform translate-y-5'
          }`}
        >
          <p 
            className="text-xl md:text-2xl text-gray-300 mb-12"
            style={{ fontFamily: "'Georgia', serif" }}
          >
            Happy birthday, Anya.
          </p>
          
          <p className="text-gray-400 text-lg mb-4">
            You completed all 20 levels of the Cave of Echoes.
          </p>
          <p className="text-gray-500 mb-8">
            The cave's heart reveals its true treasure...
          </p>
        </div>
        
        <div
          className={`transition-all duration-1000 ${
            showButton 
              ? 'opacity-100 transform translate-y-0' 
              : 'opacity-0 transform translate-y-5'
          }`}
        >
          <button
            onClick={restartGame}
            className="px-8 py-3 bg-gradient-to-r from-yellow-600 to-amber-600 text-white font-bold rounded-lg hover:from-yellow-500 hover:to-amber-500 transition-all duration-300 transform hover:scale-105"
          >
            Play Again
          </button>
        </div>
      </div>
      
      <div className="absolute bottom-8 text-gray-600 text-sm">
        Cave of Echoes - A Birthday Gift
      </div>
      
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50% { transform: scale(1.2); opacity: 0.8; }
        }
      `}</style>
    </div>
  );
}
