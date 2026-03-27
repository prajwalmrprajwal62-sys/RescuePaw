import React, { useEffect, useRef } from 'react';

export default function NeonPawParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    const particleCount = 25;

    class Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      opacity: number;
      fadeSpeed: number;

      constructor() {
        this.x = Math.random() * canvas!.width;
        this.y = canvas!.height + Math.random() * 100;
        this.size = Math.random() * 20 + 20; // 20-40px
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = -(Math.random() * 1 + 0.5);
        this.opacity = Math.random() * 0.5 + 0.3; // 0.3-0.8
        this.fadeSpeed = Math.random() * 0.002 + 0.001;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        
        if (this.y < -50) {
          this.y = canvas!.height + 50;
          this.x = Math.random() * canvas!.width;
        }
      }

      draw() {
        if (!ctx) return;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.globalAlpha = this.opacity;
        
        // Neon Glow
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#00FF88';
        ctx.fillStyle = '#00FF88';

        // Draw Paw Shape
        const s = this.size;
        // Main pad
        ctx.beginPath();
        ctx.ellipse(0, s * 0.1, s * 0.25, s * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Toes
        const toeSize = s * 0.08;
        const toePositions = [
          { x: -s * 0.18, y: -s * 0.1 },
          { x: -s * 0.06, y: -s * 0.18 },
          { x: s * 0.06, y: -s * 0.18 },
          { x: s * 0.18, y: -s * 0.1 },
        ];

        toePositions.forEach(pos => {
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, toeSize, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.restore();
      }
    }

    const init = () => {
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      init();
    };

    const animate = () => {
      // Create fade trail effect
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach(p => {
        p.update();
        p.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize);
    resize();
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 z-0 pointer-events-none opacity-20"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
