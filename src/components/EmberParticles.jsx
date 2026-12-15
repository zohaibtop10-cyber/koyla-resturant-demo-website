import React, { useEffect, useRef } from 'react';

export default function EmberParticles({ count = 45, color = 'amber' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resize = () => {
      canvas.width = canvas.parentElement.offsetWidth;
      canvas.height = canvas.parentElement.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Particle setup
    const particles = [];
    const colors = color === 'amber' 
      ? ['rgba(245, 158, 11, ', 'rgba(239, 68, 68, ', 'rgba(251, 191, 36, ', 'rgba(217, 119, 6, ']
      : ['rgba(249, 115, 22, ', 'rgba(234, 88, 12, ', 'rgba(245, 158, 11, '];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2.5 + 0.8,
        speedY: Math.random() * 0.7 + 0.3,
        speedX: (Math.random() - 0.5) * 0.4,
        opacity: Math.random() * 0.7 + 0.2,
        baseColor: colors[Math.floor(Math.random() * colors.length)],
        fadeSpeed: Math.random() * 0.01 + 0.005,
        fadeDirection: Math.random() > 0.5 ? 1 : -1,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        // Move particle
        p.y -= p.speedY;
        p.x += p.speedX;

        // Opacity pulsing
        p.opacity += p.fadeSpeed * p.fadeDirection;
        if (p.opacity > 0.85) p.fadeDirection = -1;
        if (p.opacity < 0.15) p.fadeDirection = 1;

        // Reset if offscreen
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;

        // Draw ember glow
        ctx.save();
        ctx.shadowBlur = p.size * 6;
        ctx.shadowColor = `${p.baseColor}${p.opacity})`;
        ctx.fillStyle = `${p.baseColor}${p.opacity})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [count, color]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-10 w-full h-full"
    />
  );
}
