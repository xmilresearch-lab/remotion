import React, {useEffect, useRef} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

interface Particle {
	x: number;
	y: number;
	vx: number;
	vy: number;
	life: number;
	maxLife: number;
	size: number;
	color: string;
	type: 'ember' | 'dust' | 'energy';
}

function seededRandom(seed: number): number {
	const x = Math.sin(seed) * 10000;
	return x - Math.floor(x);
}

function createParticles(
	count: number,
	color: string,
	cx: number,
	cy: number,
	seed: number,
	type: Particle['type'],
): Particle[] {
	return Array.from({length: count}, (_, i) => {
		const r = seededRandom(seed + i * 7.3);
		const r2 = seededRandom(seed + i * 3.7 + 100);
		const r3 = seededRandom(seed + i * 5.1 + 200);
		const r4 = seededRandom(seed + i * 2.9 + 300);
		const angle = r * Math.PI * 2;
		const speed = 0.5 + r2 * 2.5;
		return {
			x: cx + (r3 - 0.5) * 80,
			y: cy + (r4 - 0.5) * 80,
			vx: Math.cos(angle) * speed,
			vy: Math.sin(angle) * speed - (type === 'ember' ? 1.5 : 0),
			life: 0,
			maxLife: 40 + Math.floor(r * 60),
			size: 1 + r2 * (type === 'energy' ? 4 : 2),
			color,
			type,
		};
	});
}

export const ParticleField: React.FC<{
	color: string;
	cx: number;
	cy: number;
	intensity: number;
	seed: number;
	width: number;
	height: number;
}> = ({color, cx, cy, intensity, seed, width, height}) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const particlesRef = useRef<Particle[]>([]);

	if (particlesRef.current.length === 0) {
		particlesRef.current = [
			...createParticles(40, color, cx, cy, seed, 'ember'),
			...createParticles(60, color + '88', cx, cy, seed + 1000, 'dust'),
			...createParticles(20, '#FFD70088', cx, cy, seed + 2000, 'energy'),
		];
	}

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		ctx.clearRect(0, 0, width, height);

		const t = frame / fps;

		for (const p of particlesRef.current) {
			const age = (frame + p.maxLife * seededRandom(seed + p.x)) % p.maxLife;
			const progress = age / p.maxLife;
			const alpha = Math.sin(progress * Math.PI) * intensity;

			const px =
				p.x + p.vx * age + Math.sin(t * 2 + p.y) * (p.type === 'dust' ? 8 : 2);
			const py = p.y + p.vy * age;

			ctx.save();
			ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

			if (p.type === 'energy') {
				const gradient = ctx.createRadialGradient(px, py, 0, px, py, p.size * 3);
				gradient.addColorStop(0, p.color);
				gradient.addColorStop(1, 'transparent');
				ctx.fillStyle = gradient;
				ctx.fillRect(px - p.size * 3, py - p.size * 3, p.size * 6, p.size * 6);
			} else {
				ctx.fillStyle = p.color;
				ctx.beginPath();
				ctx.arc(px, py, p.size * (1 - progress * 0.5), 0, Math.PI * 2);
				ctx.fill();
			}

			ctx.restore();
		}
	}, [frame, fps, color, cx, cy, intensity, seed, width, height]);

	return (
		<canvas
			ref={canvasRef}
			width={width}
			height={height}
			style={{
				position: 'absolute',
				top: 0,
				left: 0,
				pointerEvents: 'none',
			}}
		/>
	);
};
