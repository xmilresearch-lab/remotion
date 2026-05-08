import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {INTRO_FRAMES} from './data';

export const Intro: React.FC = () => {
	const frame = useCurrentFrame();
	const {width, height, fps} = useVideoConfig();

	const progress = frame / INTRO_FRAMES;

	const titleSpring = spring({frame, fps, config: {damping: 20, stiffness: 80}});
	const titleY = interpolate(titleSpring, [0, 1], [120, 0]);
	const titleOpacity = interpolate(progress, [0, 0.15, 0.75, 1.0], [0, 1, 1, 0]);

	const subtitleOpacity = interpolate(progress, [0.2, 0.4, 0.75, 1.0], [0, 1, 1, 0]);
	const subtitleY = interpolate(progress, [0.2, 0.4], [30, 0], {extrapolateRight: 'clamp'});

	const glowPulse = Math.sin(frame * 0.12) * 0.3 + 0.7;

	return (
		<AbsoluteFill style={{backgroundColor: '#050300', overflow: 'hidden'}}>
			{/* Background gradient */}
			<AbsoluteFill>
				<svg width={width} height={height}>
					<defs>
						<radialGradient id="intro-bg" cx="50%" cy="40%" r="60%">
							<stop offset="0%" stopColor="#3D1C00" stopOpacity="0.8" />
							<stop offset="100%" stopColor="#050300" />
						</radialGradient>
						<radialGradient id="intro-sun" cx="50%" cy="30%" r="30%">
							<stop offset="0%" stopColor="#FFD700" stopOpacity="0.3" />
							<stop offset="100%" stopColor="transparent" />
						</radialGradient>
					</defs>
					<rect width={width} height={height} fill="url(#intro-bg)" />
					<ellipse cx={width / 2} cy={height * 0.28} rx={width * 0.4} ry={height * 0.4}
						fill="url(#intro-sun)" />

					{/* Ancient temple silhouettes */}
					{[-2, -1, 0, 1, 2].map((i) => {
						const tx = width * 0.5 + i * width * 0.22;
						const ty = height * 0.6;
						const tw = 60 + Math.abs(i) * 20;
						const th = 120 + (2 - Math.abs(i)) * 60;
						const op = 0.12 + (2 - Math.abs(i)) * 0.05;
						return (
							<g key={i} opacity={op}>
								<rect x={tx - tw / 2} y={ty - th} width={tw * 0.12} height={th} fill="#8B6914" />
								<rect x={tx + tw * 0.88 - tw / 2} y={ty - th} width={tw * 0.12} height={th} fill="#8B6914" />
								<rect x={tx - tw / 2} y={ty - th} width={tw} height={th * 0.07} fill="#8B6914" />
							</g>
						);
					})}

					{/* Lion constellation */}
					{[
						[0.5, 0.15], [0.48, 0.18], [0.52, 0.17],
						[0.44, 0.2], [0.56, 0.22], [0.49, 0.25], [0.51, 0.24],
					].map(([cx, cy], i) => (
						<circle key={i}
							cx={cx * width}
							cy={cy * height}
							r={2 + (i % 3)}
							fill="#FFD700"
							opacity={0.4 + glowPulse * 0.3}
						/>
					))}

					{/* Vignette */}
					<defs>
						<radialGradient id="intro-vignette" cx="50%" cy="50%" r="70%">
							<stop offset="50%" stopColor="transparent" />
							<stop offset="100%" stopColor="#000" stopOpacity="0.8" />
						</radialGradient>
					</defs>
					<rect width={width} height={height} fill="url(#intro-vignette)" />

					{/* Horizontal divider lines */}
					<line x1={width * 0.1} y1={height * 0.35} x2={width * 0.9} y2={height * 0.35}
						stroke="#FFD700" strokeWidth="1" opacity={titleOpacity * 0.3} />
					<line x1={width * 0.1} y1={height * 0.68} x2={width * 0.9} y2={height * 0.68}
						stroke="#FFD700" strokeWidth="1" opacity={titleOpacity * 0.3} />
				</svg>
			</AbsoluteFill>

			{/* Title text */}
			<AbsoluteFill>
				<div style={{
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					justifyContent: 'center',
					height: '100%',
					gap: 16,
					opacity: titleOpacity,
					transform: `translateY(${titleY}px)`,
				}}>
					<div style={{
						fontFamily: 'Georgia, "Times New Roman", serif',
						fontSize: 14,
						color: '#FFD700',
						letterSpacing: 10,
						textTransform: 'uppercase',
						textShadow: '0 0 20px #FFD700',
					}}>
						Warriors of the World
					</div>

					<div style={{
						fontFamily: 'Georgia, "Times New Roman", serif',
						fontSize: 68,
						fontWeight: 'bold',
						color: '#FFFACD',
						letterSpacing: 4,
						textTransform: 'uppercase',
						textShadow: '0 0 40px #FFD700, 0 0 80px #FF8C0066, 3px 3px 15px #000',
						textAlign: 'center',
						lineHeight: 1.1,
					}}>
						Feline Gods
						<br />
						of the Ancient Realm
					</div>

					<div style={{
						opacity: subtitleOpacity,
						transform: `translateY(${subtitleY}px)`,
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						gap: 8,
					}}>
						<div style={{
							width: 200,
							height: 1,
							background: 'linear-gradient(to right, transparent, #FFD700, transparent)',
							marginBottom: 8,
						}} />
						<div style={{
							fontFamily: 'Georgia, serif',
							fontSize: 18,
							color: '#D4A843',
							letterSpacing: 5,
							textTransform: 'uppercase',
						}}>
							A Mythological Universe
						</div>
						<div style={{
							fontFamily: 'Georgia, serif',
							fontSize: 13,
							color: '#FFFFFF66',
							letterSpacing: 3,
							fontStyle: 'italic',
						}}>
							{new Date().getFullYear()} · Ancient Mythology · High Fantasy
						</div>
					</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
