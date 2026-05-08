import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {FINALE_FRAMES, WARRIORS} from './data';

function seededRand(seed: number): number {
	const x = Math.sin(seed) * 10000;
	return x - Math.floor(x);
}

const CONSTELLATION_STARS: Array<{cx: number; cy: number; r: number}> = [
	{cx: 0.5, cy: 0.08, r: 3},
	{cx: 0.45, cy: 0.12, r: 2},
	{cx: 0.55, cy: 0.11, r: 2.5},
	{cx: 0.42, cy: 0.16, r: 2},
	{cx: 0.58, cy: 0.15, r: 2},
	{cx: 0.48, cy: 0.2, r: 3.5},
	{cx: 0.52, cy: 0.19, r: 2},
	{cx: 0.44, cy: 0.23, r: 1.5},
	{cx: 0.56, cy: 0.24, r: 2},
	{cx: 0.5, cy: 0.27, r: 4},
	// Paws
	{cx: 0.37, cy: 0.3, r: 2},
	{cx: 0.63, cy: 0.3, r: 2},
	{cx: 0.35, cy: 0.35, r: 1.5},
	{cx: 0.65, cy: 0.35, r: 1.5},
	// Tail
	{cx: 0.68, cy: 0.18, r: 1.5},
	{cx: 0.74, cy: 0.13, r: 1.5},
	{cx: 0.78, cy: 0.1, r: 2},
	// Ear tips
	{cx: 0.43, cy: 0.06, r: 1.5},
	{cx: 0.57, cy: 0.06, r: 1.5},
];

// Randomly placed background stars
const BG_STARS = Array.from({length: 120}, (_, i) => ({
	cx: seededRand(i * 13 + 1),
	cy: seededRand(i * 7 + 2) * 0.7,
	r: 0.5 + seededRand(i * 11 + 3) * 1.5,
	twinkle: seededRand(i * 5 + 4),
}));

export const Finale: React.FC = () => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();

	const progress = frame / FINALE_FRAMES;

	// Camera rise: starts ground level, ends sky
	const cameraY = interpolate(progress, [0, 0.6], [0, -height * 0.3], {extrapolateRight: 'clamp'});
	const cameraScale = interpolate(progress, [0, 1], [1.0, 0.7], {extrapolateRight: 'clamp'});

	// Constellation appear
	const constellationOpacity = interpolate(progress, [0.45, 0.75], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const constellationScale = interpolate(progress, [0.45, 0.75], [0.5, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	// Final fade to gold
	const goldFade = interpolate(progress, [0.85, 1.0], [0, 1], {extrapolateLeft: 'clamp'});

	// Warrior grid opacity
	const gridOpacity = interpolate(progress, [0, 0.1, 0.8, 1.0], [0, 1, 1, 0.4]);

	// Roar pulse
	const roarPulse = Math.sin(frame * 0.25) * 0.15 + 0.85;

	// Sun flare intensity
	const sunFlare = interpolate(progress, [0, 0.3], [0.3, 1], {extrapolateRight: 'clamp'});

	return (
		<AbsoluteFill style={{backgroundColor: '#020100', overflow: 'hidden'}}>
			<AbsoluteFill
				style={{
					transform: `translateY(${cameraY}px) scale(${cameraScale})`,
					transformOrigin: 'center center',
				}}
			>
				{/* Sky gradient */}
				<AbsoluteFill>
					<svg width={width} height={height + 300}>
						<defs>
							<linearGradient id="finale-sky" x1="0%" y1="0%" x2="0%" y2="100%">
								<stop offset="0%" stopColor="#020100" />
								<stop offset="25%" stopColor="#0D0A03" />
								<stop offset="60%" stopColor="#3D1C00" />
								<stop offset="100%" stopColor="#C04000" />
							</linearGradient>
							<radialGradient id="finale-sun" cx="50%" cy="55%" r="45%">
								<stop offset="0%" stopColor="#FFF0A0" stopOpacity="0.95" />
								<stop offset="20%" stopColor="#FFD700" stopOpacity="0.6" />
								<stop offset="60%" stopColor="#FF8C00" stopOpacity="0.2" />
								<stop offset="100%" stopColor="transparent" />
							</radialGradient>
						</defs>
						<rect width={width} height={height + 300} fill="url(#finale-sky)" />

						{/* Background stars */}
						{BG_STARS.map((s, i) => (
							<circle
								key={i}
								cx={s.cx * width}
								cy={s.cy * height}
								r={s.r}
								fill="#FFFACD"
								opacity={(0.3 + Math.sin(frame * 0.07 + s.twinkle * 10) * 0.2) * Math.min(1, progress * 3)}
							/>
						))}

						{/* Grand sun */}
						<ellipse cx={width / 2} cy={height * 0.55} rx={width * 0.5 * sunFlare} ry={height * 0.45 * sunFlare}
							fill="url(#finale-sun)" />
						<circle cx={width / 2} cy={height * 0.55} r={55 * sunFlare} fill="#FFFACD" opacity="0.9" />

						{/* Sun rays */}
						{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
							const angle = (i / 12) * Math.PI * 2 + frame * 0.003;
							const len = 200 + i * 15;
							return (
								<line
									key={i}
									x1={width / 2}
									y1={height * 0.55}
									x2={width / 2 + Math.cos(angle) * len}
									y2={height * 0.55 + Math.sin(angle) * len}
									stroke="#FFD700"
									strokeWidth="2"
									opacity={0.12 * sunFlare}
								/>
							);
						})}

						{/* Massive temples in background */}
						{[-2, -1, 0, 1, 2].map((i) => {
							const tx = width * 0.5 + i * width * 0.28;
							const ty = height * 0.58;
							const tw = 80 + (2 - Math.abs(i)) * 60;
							const th = 150 + (2 - Math.abs(i)) * 120;
							const op = 0.08 + (2 - Math.abs(i)) * 0.06;
							return (
								<g key={i} opacity={op}>
									<rect x={tx - tw / 2} y={ty - th} width={tw * 0.1} height={th} fill="#C8860A" />
									<rect x={tx + tw * 0.9 - tw / 2} y={ty - th} width={tw * 0.1} height={th} fill="#C8860A" />
									<rect x={tx - tw / 2} y={ty - th} width={tw} height={th * 0.06} fill="#C8860A" />
									{/* Columns inner */}
									{[-1, 0, 1].map((c) => (
										<rect key={c}
											x={tx + c * tw * 0.3 - 4}
											y={ty - th * 0.9}
											width={8}
											height={th * 0.8}
											fill="#B8760A"
											opacity="0.7"
										/>
									))}
								</g>
							);
						})}

						{/* Giant feline statues */}
						{[-1, 1].map((side) => {
							const sx = width * 0.5 + side * width * 0.38;
							const sy = height * 0.62;
							const sh = 160;
							return (
								<g key={side} opacity={0.25}>
									{/* Pedestal */}
									<rect x={sx - 40} y={sy} width={80} height={sh * 0.4} fill="#8B6914" />
									{/* Feline body */}
									<ellipse cx={sx} cy={sy - sh * 0.2} rx={35} ry={sh * 0.25} fill="#8B6914" />
									{/* Head */}
									<circle cx={sx + side * 30} cy={sy - sh * 0.5} r={25} fill="#8B6914" />
									{/* Eyes glow */}
									<circle cx={sx + side * 22} cy={sy - sh * 0.52} r={4} fill="#FFD700" opacity="0.8" />
									<circle cx={sx + side * 38} cy={sy - sh * 0.52} r={4} fill="#FFD700" opacity="0.8" />
								</g>
							);
						})}

						{/* Ground */}
						<rect x={0} y={height * 0.72} width={width} height={height * 0.28}
							fill="#1A0A00" opacity="0.8" />
					</svg>
				</AbsoluteFill>

				{/* Warrior grid - small warrior icons representing all nations */}
				<AbsoluteFill style={{opacity: gridOpacity}}>
					<div style={{
						position: 'absolute',
						bottom: 0,
						left: 0,
						right: 0,
						display: 'flex',
						flexWrap: 'wrap',
						justifyContent: 'center',
						alignItems: 'flex-end',
						gap: 3,
						padding: '0 20px 30px',
					}}>
						{WARRIORS.map((w, i) => {
							const appear = interpolate(
								progress,
								[i * 0.01, i * 0.01 + 0.08],
								[0, 1],
								{extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
							);
							const pulse = 0.85 + Math.sin(frame * 0.2 + i * 0.5) * 0.15;
							return (
								<div
									key={w.country}
									style={{
										opacity: appear * pulse,
										display: 'flex',
										flexDirection: 'column',
										alignItems: 'center',
										width: 38,
									}}
								>
									{/* Mini feline icon */}
									<svg width={36} height={36}>
										<circle cx={18} cy={18} r={14}
											fill={w.armorColor}
											stroke={w.accentColor}
											strokeWidth="1.5"
										/>
										{/* Eyes */}
										<ellipse cx={14} cy={16} rx={2.5} ry={2} fill={w.eyeColor} opacity="0.9" />
										<ellipse cx={22} cy={16} rx={2.5} ry={2} fill={w.eyeColor} opacity="0.9" />
										{/* Ears */}
										<polygon points="11,10 14,5 16,10" fill={w.armorColor} />
										<polygon points="20,10 22,5 25,10" fill={w.armorColor} />
									</svg>
									<div style={{
										fontFamily: 'Georgia, serif',
										fontSize: 6,
										color: w.accentColor,
										textAlign: 'center',
										marginTop: 1,
										letterSpacing: 0.5,
										lineHeight: 1.1,
									}}>
										{w.country.toUpperCase()}
									</div>
								</div>
							);
						})}
					</div>
				</AbsoluteFill>

				{/* Celestial constellation */}
				<AbsoluteFill style={{pointerEvents: 'none'}}>
					<svg width={width} height={height}>
						<defs>
							<filter id="star-glow">
								<feGaussianBlur stdDeviation="4" result="blur" />
								<feComposite in="SourceGraphic" in2="blur" operator="over" />
							</filter>
						</defs>
						<g
							opacity={constellationOpacity}
							transform={`translate(${width / 2},${height * 0.02}) scale(${constellationScale}) translate(${-width / 2},${-height * 0.02})`}
						>
							{/* Constellation lines */}
							{CONSTELLATION_STARS.slice(0, -3).map((s, i) => {
								const next = CONSTELLATION_STARS[i + 1];
								if (!next) return null;
								return (
									<line
										key={i}
										x1={s.cx * width}
										y1={s.cy * height}
										x2={next.cx * width}
										y2={next.cy * height}
										stroke="#FFD700"
										strokeWidth="1"
										opacity={0.3 * roarPulse}
									/>
								);
							})}
							{/* Stars */}
							{CONSTELLATION_STARS.map((s, i) => (
								<g key={i}>
									<circle
										cx={s.cx * width}
										cy={s.cy * height}
										r={s.r * 3}
										fill="#FFD700"
										opacity={0.15 * roarPulse}
										filter="url(#star-glow)"
									/>
									<circle
										cx={s.cx * width}
										cy={s.cy * height}
										r={s.r}
										fill="#FFFACD"
										opacity={0.9 * roarPulse}
										filter="url(#star-glow)"
									/>
								</g>
							))}
						</g>

						{/* "Every civilization" text */}
						<text
							x={width / 2}
							y={height * 0.4}
							textAnchor="middle"
							fill="#FFD700"
							fontSize="22"
							fontFamily="Georgia, serif"
							letterSpacing="5"
							opacity={interpolate(progress, [0.5, 0.7, 0.85, 1.0], [0, 1, 1, 0])}
						>
							WARRIORS OF EVERY CIVILIZATION
						</text>
						<text
							x={width / 2}
							y={height * 0.44}
							textAnchor="middle"
							fill="#FFFFFF88"
							fontSize="14"
							fontFamily="Georgia, serif"
							letterSpacing="3"
							fontStyle="italic"
							opacity={interpolate(progress, [0.55, 0.72, 0.85, 1.0], [0, 1, 1, 0])}
						>
							United beneath the celestial feline constellation
						</text>

						{/* Vignette */}
						<defs>
							<radialGradient id="finale-vignette" cx="50%" cy="50%" r="70%">
								<stop offset="40%" stopColor="transparent" />
								<stop offset="100%" stopColor="#000" stopOpacity="0.7" />
							</radialGradient>
						</defs>
						<rect width={width} height={height} fill="url(#finale-vignette)" />
					</svg>
				</AbsoluteFill>
			</AbsoluteFill>

			{/* Final golden fade */}
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse at center, #FFD700, #FF8C00)`,
					opacity: goldFade * 0.9,
					pointerEvents: 'none',
				}}
			/>

			{/* Final title card */}
			{progress > 0.88 && (
				<AbsoluteFill style={{pointerEvents: 'none'}}>
					<div style={{
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						justifyContent: 'center',
						height: '100%',
						opacity: interpolate(progress, [0.88, 0.95], [0, 1]),
					}}>
						<div style={{
							fontFamily: 'Georgia, "Times New Roman", serif',
							fontSize: 52,
							fontWeight: 'bold',
							color: '#1A0A00',
							letterSpacing: 6,
							textTransform: 'uppercase',
							textShadow: '0 2px 8px #0008',
						}}>
							Feline Gods
						</div>
						<div style={{
							fontFamily: 'Georgia, serif',
							fontSize: 16,
							color: '#3D1C00',
							letterSpacing: 8,
							textTransform: 'uppercase',
							marginTop: 12,
						}}>
							of the Ancient Realm
						</div>
					</div>
				</AbsoluteFill>
			)}
		</AbsoluteFill>
	);
};
