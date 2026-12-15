import React, { useEffect, useRef } from 'react';

export default function HeroParticles() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;

    const resize = () => {
      canvas.width = canvas.parentElement.offsetWidth;
      canvas.height = canvas.parentElement.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Warm bokeh and glowing ember particles
    const particles = [];
    const particleCount = 40;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 2.2 + 0.6,
        isBokeh: Math.random() > 0.7,
        bokehRadius: Math.random() * 12 + 6,
        speedY: Math.random() * 0.45 + 0.15,
        speedX: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.6 + 0.2,
        pulseSpeed: Math.random() * 0.015 + 0.005,
        pulseDirection: Math.random() > 0.5 ? 1 : -1,
        color: Math.random() > 0.4 ? 'rgba(255, 160, 40, ' : 'rgba(255, 90, 20, ',
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.y -= p.speedY;
        p.x += p.speedX;

        // Pulse opacity
        p.opacity += p.pulseSpeed * p.pulseDirection;
        if (p.opacity > 0.8) p.pulseDirection = -1;
        if (p.opacity < 0.15) p.pulseDirection = 1;

        // Reset if moved offscreen
        if (p.y < -20) {
          p.y = canvas.height + 20;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -20) p.x = canvas.width + 20;
        if (p.x > canvas.width + 20) p.x = -20;

        ctx.save();
        if (p.isBokeh) {
          // Soft glowing bokeh orb
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.bokehRadius);
          grad.addColorStop(0, `${p.color}${p.opacity * 0.4})`);
          grad.addColorStop(1, `${p.color}0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.bokehRadius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Sharp fiery ember spark
          ctx.shadowBlur = p.radius * 8;
          ctx.shadowColor = `${p.color}${p.opacity})`;
          ctx.fillStyle = `${p.color}${p.opacity})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-10 w-full h-full"
    />
  );
}
