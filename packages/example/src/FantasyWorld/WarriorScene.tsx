import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background} from './Background';
import {ParticleField} from './Particles';
import {WarriorSilhouette} from './WarriorSilhouette';
import type {Warrior} from './data';
import {FRAMES_PER_WARRIOR} from './data';

const PHASE_APPROACH = 0.0;
const PHASE_GLOW = 0.25;
const PHASE_TRANSFORM = 0.45;
const PHASE_FELINE = 0.75;
const PHASE_ROAR = 0.88;

export const WarriorScene: React.FC<{
	warrior: Warrior;
	index: number;
}> = ({warrior, index}) => {
	const frame = useCurrentFrame();
	const {width, height, fps} = useVideoConfig();

	const progress = frame / FRAMES_PER_WARRIOR;

	// Phase-specific progress
	const approachProgress = interpolate(progress, [PHASE_APPROACH, PHASE_GLOW], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const glowProgress = interpolate(progress, [PHASE_GLOW, PHASE_TRANSFORM], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const transformProgress = interpolate(progress, [PHASE_TRANSFORM, PHASE_FELINE], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const roarProgress = interpolate(progress, [PHASE_ROAR, 1.0], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	// Camera push-in zoom
	const cameraZoom = interpolate(progress, [0, 0.8], [0.85, 1.12], {
		extrapolateRight: 'clamp',
	});

	// Dust explosion on roar
	const dustExplosion = interpolate(roarProgress, [0, 0.3, 1], [0, 1, 0.3]);

	// Glowing eye intensity
	const eyeGlow = interpolate(glowProgress, [0, 0.5, 1], [0, 0.8, 1]);

	// Name slide-in
	const nameY = interpolate(
		spring({frame, fps, config: {damping: 18, stiffness: 120}}),
		[0, 1],
		[80, 0],
	);
	const nameOpacity = interpolate(progress, [0, 0.1, 0.85, 1.0], [0, 1, 1, 0]);

	// Info panel opacity
	const infoOpacity = interpolate(progress, [0.05, 0.18, 0.78, 0.95], [0, 1, 1, 0]);

	// Transition flash at end
	const endFlash = interpolate(progress, [0.9, 1.0], [0, 1], {extrapolateLeft: 'clamp'});

	// Wind particle intensity
	const particleIntensity = 0.3 + glowProgress * 0.4 + transformProgress * 0.3;

	// Vignette intensity
	const vignetteStrength = 0.5 + glowProgress * 0.2;

	return (
		<AbsoluteFill style={{backgroundColor: '#0A0602', overflow: 'hidden'}}>
			{/* Background */}
			<Background
				warrior={warrior}
				progress={approachProgress}
				width={width}
				height={height}
				cameraShake={progress}
			/>

			{/* Main camera zoom wrapper */}
			<AbsoluteFill
				style={{
					transform: `scale(${cameraZoom})`,
					transformOrigin: 'center 70%',
				}}
			>
				{/* Warrior silhouette */}
				<AbsoluteFill>
					<WarriorSilhouette
						warrior={warrior}
						transformProgress={transformProgress}
						glowIntensity={eyeGlow}
						width={width}
						height={height}
					/>
				</AbsoluteFill>

				{/* Particles */}
				<ParticleField
					color={warrior.particleColor}
					cx={width * 0.5}
					cy={height * 0.45}
					intensity={particleIntensity}
					seed={index * 999 + 1}
					width={width}
					height={height}
				/>
			</AbsoluteFill>

			{/* Dust explosion ring */}
			{dustExplosion > 0 && (
				<AbsoluteFill style={{pointerEvents: 'none'}}>
					<svg width={width} height={height}>
						<ellipse
							cx={width / 2}
							cy={height * 0.75}
							rx={width * 0.3 * dustExplosion}
							ry={height * 0.06 * dustExplosion}
							fill={warrior.particleColor}
							opacity={0.2 * (1 - dustExplosion * 0.7)}
						/>
						<ellipse
							cx={width / 2}
							cy={height * 0.75}
							rx={width * 0.5 * dustExplosion}
							ry={height * 0.1 * dustExplosion}
							fill={warrior.particleColor}
							opacity={0.08 * (1 - dustExplosion * 0.5)}
						/>
					</svg>
				</AbsoluteFill>
			)}

			{/* Vignette */}
			<AbsoluteFill style={{pointerEvents: 'none'}}>
				<svg width={width} height={height}>
					<defs>
						<radialGradient id="vignette" cx="50%" cy="50%" r="70%">
							<stop offset="40%" stopColor="transparent" />
							<stop offset="100%" stopColor="#000" stopOpacity={vignetteStrength} />
						</radialGradient>
					</defs>
					<rect width={width} height={height} fill="url(#vignette)" />
				</svg>
			</AbsoluteFill>

			{/* Country name */}
			<AbsoluteFill style={{pointerEvents: 'none'}}>
				<div
					style={{
						position: 'absolute',
						bottom: height * 0.18,
						left: 0,
						right: 0,
						textAlign: 'center',
						opacity: nameOpacity,
						transform: `translateY(${nameY}px)`,
					}}
				>
					<div
						style={{
							fontFamily: 'Georgia, "Times New Roman", serif',
							fontSize: 52,
							fontWeight: 'bold',
							color: warrior.accentColor,
							textShadow: `0 0 30px ${warrior.eyeColor}, 0 0 60px ${warrior.eyeColor}66, 2px 2px 8px #000`,
							letterSpacing: 6,
							textTransform: 'uppercase',
						}}
					>
						{warrior.country}
					</div>
				</div>
			</AbsoluteFill>

			{/* Info panel — feline name */}
			<AbsoluteFill style={{pointerEvents: 'none'}}>
				<div
					style={{
						position: 'absolute',
						bottom: height * 0.1,
						left: 0,
						right: 0,
						textAlign: 'center',
						opacity: infoOpacity,
					}}
				>
					<div
						style={{
							fontFamily: 'Georgia, serif',
							fontSize: 20,
							color: warrior.particleColor,
							textShadow: `0 0 15px ${warrior.eyeColor}88, 1px 1px 4px #000`,
							letterSpacing: 3,
							textTransform: 'uppercase',
						}}
					>
						{warrior.feline}
					</div>
					<div
						style={{
							fontFamily: 'Georgia, serif',
							fontSize: 13,
							color: '#FFFFFF88',
							fontStyle: 'italic',
							letterSpacing: 2,
							marginTop: 4,
						}}
					>
						{warrior.felineLatin}
					</div>
				</div>
			</AbsoluteFill>

			{/* Transformation label */}
			{transformProgress > 0.1 && transformProgress < 0.95 && (
				<AbsoluteFill style={{pointerEvents: 'none'}}>
					<div
						style={{
							position: 'absolute',
							top: height * 0.06,
							left: 0,
							right: 0,
							textAlign: 'center',
							opacity: Math.sin(transformProgress * Math.PI) * 0.85,
						}}
					>
						<div
							style={{
								fontFamily: 'Georgia, serif',
								fontSize: 16,
								color: warrior.eyeColor,
								letterSpacing: 8,
								textTransform: 'uppercase',
								textShadow: `0 0 20px ${warrior.eyeColor}`,
							}}
						>
							Transformation
						</div>
					</div>
				</AbsoluteFill>
			)}

			{/* End flash/transition */}
			<AbsoluteFill
				style={{
					backgroundColor: warrior.accentColor,
					opacity: endFlash * 0.85,
					pointerEvents: 'none',
				}}
			/>

			{/* Film grain overlay */}
			<AbsoluteFill style={{pointerEvents: 'none', opacity: 0.03}}>
				<svg width={width} height={height}>
					<filter id="grain">
						<feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed={frame} />
						<feColorMatrix type="saturate" values="0" />
					</filter>
					<rect width={width} height={height} filter="url(#grain)" />
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
