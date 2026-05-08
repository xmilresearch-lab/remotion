import React from 'react';
import {interpolate} from 'remotion';
import type {Warrior} from './data';

function seededRand(seed: number): number {
	const x = Math.sin(seed) * 10000;
	return x - Math.floor(x);
}

const TempleArch: React.FC<{
	x: number;
	y: number;
	w: number;
	h: number;
	color: string;
	opacity: number;
}> = ({x, y, w, h, color, opacity}) => (
	<g opacity={opacity}>
		{/* Columns */}
		<rect x={x} y={y} width={w * 0.12} height={h} fill={color} />
		<rect x={x + w * 0.88} y={y} width={w * 0.12} height={h} fill={color} />
		{/* Lintel */}
		<rect x={x} y={y} width={w} height={h * 0.08} fill={color} />
		{/* Arch */}
		<path
			d={`M${x + w * 0.12},${y + h * 0.08} Q${x + w * 0.5},${y - h * 0.15} ${x + w * 0.88},${y + h * 0.08}`}
			fill={color}
			opacity="0.5"
		/>
		{/* Steps */}
		<rect x={x - w * 0.05} y={y + h} width={w * 1.1} height={h * 0.04} fill={color} opacity="0.6" />
		<rect x={x - w * 0.1} y={y + h * 1.04} width={w * 1.2} height={h * 0.04} fill={color} opacity="0.5" />
	</g>
);

const Statue: React.FC<{x: number; y: number; h: number; color: string; opacity: number}> = ({
	x, y, h, color, opacity,
}) => (
	<g opacity={opacity}>
		{/* Pedestal */}
		<rect x={x - h * 0.12} y={y + h * 0.7} width={h * 0.24} height={h * 0.3} fill={color} />
		{/* Figure body */}
		<ellipse cx={x} cy={y + h * 0.35} rx={h * 0.07} ry={h * 0.35} fill={color} />
		{/* Head */}
		<circle cx={x} cy={y} r={h * 0.1} fill={color} />
		{/* Arms up */}
		<line x1={x} y1={y + h * 0.2} x2={x - h * 0.2} y2={y + h * 0.05} stroke={color} strokeWidth={h * 0.05} strokeLinecap="round" />
		<line x1={x} y1={y + h * 0.2} x2={x + h * 0.2} y2={y + h * 0.05} stroke={color} strokeWidth={h * 0.05} strokeLinecap="round" />
	</g>
);

const Mountain: React.FC<{x: number; baseY: number; w: number; h: number; color: string; opacity: number}> = ({
	x, baseY, w, h, color, opacity,
}) => (
	<polygon
		points={`${x},${baseY} ${x + w * 0.5},${baseY - h} ${x + w},${baseY}`}
		fill={color}
		opacity={opacity}
	/>
);

export const Background: React.FC<{
	warrior: Warrior;
	progress: number;
	width: number;
	height: number;
	cameraShake: number;
}> = ({warrior, progress, width, height, cameraShake}) => {
	const [c1, c2, c3] = warrior.bgGradient;

	// Slight parallax on camera push-in
	const scale = 1 + interpolate(progress, [0, 1], [0, 0.08]);
	const tx = Math.sin(cameraShake * 3.7) * 4;
	const ty = Math.cos(cameraShake * 2.9) * 2;

	const seed = warrior.country.charCodeAt(0) * 17 + warrior.country.charCodeAt(1) * 31;

	return (
		<svg
			width={width}
			height={height}
			viewBox={`0 0 ${width} ${height}`}
			style={{
				position: 'absolute',
				top: 0,
				left: 0,
				transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
				transformOrigin: 'center bottom',
			}}
		>
			<defs>
				<linearGradient id={`sky-${warrior.country}`} x1="0%" y1="0%" x2="0%" y2="100%">
					<stop offset="0%" stopColor="#0D0A03" />
					<stop offset="30%" stopColor={c1} />
					<stop offset="70%" stopColor={c2} />
					<stop offset="100%" stopColor={c3} />
				</linearGradient>
				<linearGradient id={`ground-${warrior.country}`} x1="0%" y1="0%" x2="0%" y2="100%">
					<stop offset="0%" stopColor={c2} stopOpacity="0.6" />
					<stop offset="100%" stopColor="#0A0602" />
				</linearGradient>
				<filter id={`haze-${warrior.country}`}>
					<feGaussianBlur stdDeviation="3" />
				</filter>
				<radialGradient id={`sun-${warrior.country}`} cx="50%" cy="25%" r="40%">
					<stop offset="0%" stopColor="#FFFACD" stopOpacity="0.9" />
					<stop offset="40%" stopColor={c3} stopOpacity="0.4" />
					<stop offset="100%" stopColor="transparent" />
				</radialGradient>
			</defs>

			{/* Sky */}
			<rect width={width} height={height} fill={`url(#sky-${warrior.country})`} />

			{/* Sun glow */}
			<ellipse cx={width * 0.5} cy={height * 0.22} rx={width * 0.35} ry={height * 0.35}
				fill={`url(#sun-${warrior.country})`} />

			{/* Sun disc */}
			<circle cx={width * 0.5} cy={height * 0.18} r={40} fill="#FFFACD" opacity="0.9" />
			<circle cx={width * 0.5} cy={height * 0.18} r={55} fill={c3} opacity="0.4" />

			{/* Far mountains */}
			{[0, 1, 2, 3, 4].map((i) => {
				const mx = (seededRand(seed + i * 13) * 1.4 - 0.2) * width;
				const mw = 80 + seededRand(seed + i * 7) * 200;
				const mh = 80 + seededRand(seed + i * 11) * 160;
				return (
					<Mountain
						key={i}
						x={mx}
						baseY={height * 0.55}
						w={mw}
						h={mh}
						color={c1}
						opacity={0.25 + seededRand(seed + i * 5) * 0.2}
					/>
				);
			})}

			{/* Atmospheric haze layer */}
			<rect
				x={0}
				y={height * 0.4}
				width={width}
				height={height * 0.15}
				fill={c3}
				opacity="0.12"
				filter={`url(#haze-${warrior.country})`}
			/>

			{/* Background temples */}
			{[-1, 0, 1].map((side) => {
				const tx2 = width * 0.5 + side * width * 0.32;
				const ty2 = height * 0.38;
				const tw = 90 + seededRand(seed + side * 23) * 60;
				const th = 80 + seededRand(seed + side * 19) * 80;
				return (
					<TempleArch
						key={side}
						x={tx2 - tw / 2}
						y={ty2 - th}
						w={tw}
						h={th}
						color={c1}
						opacity={0.35 - Math.abs(side) * 0.05}
					/>
				);
			})}

			{/* Mid ground statues */}
			{[-1, 1].map((side) => {
				const sx = width * 0.5 + side * width * 0.35;
				const sy = height * 0.48;
				const sh = 70;
				return (
					<Statue
						key={side}
						x={sx}
						y={sy}
						h={sh}
						color={c2}
						opacity={0.5}
					/>
				);
			})}

			{/* Ground */}
			<rect x={0} y={height * 0.7} width={width} height={height * 0.3}
				fill={`url(#ground-${warrior.country})`} />

			{/* Ground texture lines */}
			{[0, 1, 2, 3].map((i) => (
				<line
					key={i}
					x1={width * 0.1}
					y1={height * (0.72 + i * 0.06)}
					x2={width * 0.9}
					y2={height * (0.72 + i * 0.06)}
					stroke={c2}
					strokeWidth="1"
					opacity={0.15 - i * 0.03}
				/>
			))}

			{/* Foreground arch - main frame */}
			<TempleArch
				x={width * 0.08}
				y={height * 0.05}
				w={width * 0.84}
				h={height * 0.9}
				color={c1}
				opacity={0.15}
			/>

			{/* Dust / fog at ground level */}
			<rect x={0} y={height * 0.65} width={width} height={height * 0.1}
				fill={c3}
				opacity="0.08"
				filter={`url(#haze-${warrior.country})`}
			/>

			{/* Volumetric light rays */}
			{[0, 1, 2, 3, 4].map((i) => {
				const angle = -0.3 + (i / 4) * 0.6;
				const opacity = (0.04 + seededRand(seed + i * 17) * 0.04) * (1 + progress * 0.5);
				return (
					<polygon
						key={i}
						points={`
							${width * 0.5 + angle * width * 0.3},${height * 0.18}
							${width * 0.5 + angle * width * 0.3 + 15},${height * 0.18}
							${width * 0.5 + angle * width * 0.3 + 80 + i * 20},${height * 0.75}
							${width * 0.5 + angle * width * 0.3 - 20},${height * 0.75}
						`}
						fill="#FFF8DC"
						opacity={opacity}
					/>
				);
			})}

			{/* Environment label */}
			<text
				x={width * 0.5}
				y={height * 0.08}
				textAnchor="middle"
				fill={c3}
				fontSize="14"
				fontFamily="serif"
				opacity="0.7"
				letterSpacing="3"
			>
				{warrior.environment.toUpperCase()}
			</text>
		</svg>
	);
};
