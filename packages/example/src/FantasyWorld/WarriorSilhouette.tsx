import React from 'react';
import {interpolate} from 'remotion';
import type {Warrior} from './data';

const RUNE_PATHS = [
	'M50,10 L60,30 L80,30 L65,45 L70,65 L50,50 L30,65 L35,45 L20,30 L40,30 Z',
	'M50,5 L55,25 L75,20 L60,35 L65,55 L50,45 L35,55 L40,35 L25,20 L45,25 Z',
	'M50,15 C60,5 75,10 70,25 C80,20 85,35 70,40 C75,55 60,60 50,50 C40,60 25,55 30,40 C15,35 20,20 30,25 C25,10 40,5 50,15 Z',
];

export const WarriorSilhouette: React.FC<{
	warrior: Warrior;
	transformProgress: number;
	glowIntensity: number;
	width: number;
	height: number;
}> = ({warrior, transformProgress, glowIntensity, width, height}) => {
	const centerX = width / 2;
	const baseY = height * 0.85;
	const warriorH = height * 0.7;
	const shoulderW = width * 0.22;

	// Morph: warrior → feline
	const humanOpacity = interpolate(transformProgress, [0, 0.6, 1], [1, 0.2, 0]);
	const felineOpacity = interpolate(transformProgress, [0, 0.4, 1], [0, 0, 1]);

	const glowR = 60 + glowIntensity * 80;
	const glowAlpha = 0.3 + glowIntensity * 0.5;

	const armorC = warrior.armorColor;
	const accentC = warrior.accentColor;
	const eyeC = warrior.eyeColor;

	return (
		<svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
			<defs>
				<filter id={`glow-${warrior.country}`}>
					<feGaussianBlur stdDeviation="8" result="blur" />
					<feComposite in="SourceGraphic" in2="blur" operator="over" />
				</filter>
				<radialGradient id={`aura-${warrior.country}`} cx="50%" cy="50%" r="50%">
					<stop offset="0%" stopColor={eyeC} stopOpacity={glowAlpha} />
					<stop offset="100%" stopColor={eyeC} stopOpacity="0" />
				</radialGradient>
				<linearGradient
					id={`armor-${warrior.country}`}
					x1="0%"
					y1="0%"
					x2="100%"
					y2="100%"
				>
					<stop offset="0%" stopColor={accentC} />
					<stop offset="40%" stopColor={armorC} />
					<stop offset="100%" stopColor="#1A0A00" />
				</linearGradient>
				<linearGradient
					id={`fur-${warrior.country}`}
					x1="0%"
					y1="0%"
					x2="0%"
					y2="100%"
				>
					<stop offset="0%" stopColor={accentC} />
					<stop offset="50%" stopColor={armorC} />
					<stop offset="100%" stopColor="#2A1A00" />
				</linearGradient>
			</defs>

			{/* Aura halo */}
			<ellipse
				cx={centerX}
				cy={baseY - warriorH * 0.5}
				rx={glowR}
				ry={glowR * 1.3}
				fill={`url(#aura-${warrior.country})`}
			/>

			{/* HUMAN WARRIOR */}
			<g opacity={humanOpacity}>
				{/* Cape */}
				<path
					d={`M${centerX - shoulderW},${baseY - warriorH * 0.75}
						C${centerX - shoulderW * 1.4},${baseY - warriorH * 0.4}
						 ${centerX - shoulderW * 1.2},${baseY - warriorH * 0.1}
						 ${centerX - shoulderW * 0.3},${baseY}
						L${centerX + shoulderW * 0.3},${baseY}
						C${centerX + shoulderW * 1.2},${baseY - warriorH * 0.1}
						 ${centerX + shoulderW * 1.4},${baseY - warriorH * 0.4}
						 ${centerX + shoulderW},${baseY - warriorH * 0.75} Z`}
					fill={armorC}
					opacity="0.7"
				/>
				{/* Legs */}
				<rect
					x={centerX - shoulderW * 0.55}
					y={baseY - warriorH * 0.35}
					width={shoulderW * 0.45}
					height={warriorH * 0.35}
					rx="4"
					fill={`url(#armor-${warrior.country})`}
				/>
				<rect
					x={centerX + shoulderW * 0.1}
					y={baseY - warriorH * 0.35}
					width={shoulderW * 0.45}
					height={warriorH * 0.35}
					rx="4"
					fill={`url(#armor-${warrior.country})`}
				/>
				{/* Torso */}
				<path
					d={`M${centerX - shoulderW * 0.9},${baseY - warriorH * 0.75}
						L${centerX + shoulderW * 0.9},${baseY - warriorH * 0.75}
						L${centerX + shoulderW * 0.65},${baseY - warriorH * 0.35}
						L${centerX - shoulderW * 0.65},${baseY - warriorH * 0.35} Z`}
					fill={`url(#armor-${warrior.country})`}
				/>
				{/* Chest plate detail */}
				<path
					d={`M${centerX - shoulderW * 0.5},${baseY - warriorH * 0.72}
						L${centerX + shoulderW * 0.5},${baseY - warriorH * 0.72}
						L${centerX + shoulderW * 0.35},${baseY - warriorH * 0.42}
						L${centerX - shoulderW * 0.35},${baseY - warriorH * 0.42} Z`}
					fill={accentC}
					opacity="0.3"
				/>
				{/* Arms */}
				<path
					d={`M${centerX - shoulderW * 0.9},${baseY - warriorH * 0.75}
						L${centerX - shoulderW * 1.3},${baseY - warriorH * 0.55}
						L${centerX - shoulderW * 1.2},${baseY - warriorH * 0.3}
						L${centerX - shoulderW * 0.8},${baseY - warriorH * 0.3} Z`}
					fill={`url(#armor-${warrior.country})`}
				/>
				<path
					d={`M${centerX + shoulderW * 0.9},${baseY - warriorH * 0.75}
						L${centerX + shoulderW * 1.3},${baseY - warriorH * 0.55}
						L${centerX + shoulderW * 1.2},${baseY - warriorH * 0.3}
						L${centerX + shoulderW * 0.8},${baseY - warriorH * 0.3} Z`}
					fill={`url(#armor-${warrior.country})`}
				/>
				{/* Shoulder guards */}
				<ellipse
					cx={centerX - shoulderW * 1.05}
					cy={baseY - warriorH * 0.77}
					rx={shoulderW * 0.3}
					ry={shoulderW * 0.18}
					fill={accentC}
					opacity="0.8"
				/>
				<ellipse
					cx={centerX + shoulderW * 1.05}
					cy={baseY - warriorH * 0.77}
					rx={shoulderW * 0.3}
					ry={shoulderW * 0.18}
					fill={accentC}
					opacity="0.8"
				/>
				{/* Neck */}
				<rect
					x={centerX - shoulderW * 0.18}
					y={baseY - warriorH * 0.92}
					width={shoulderW * 0.36}
					height={warriorH * 0.17}
					fill="#5C3A1E"
				/>
				{/* Head - helmet */}
				<ellipse
					cx={centerX}
					cy={baseY - warriorH * 0.98}
					rx={shoulderW * 0.38}
					ry={shoulderW * 0.35}
					fill={`url(#armor-${warrior.country})`}
				/>
				{/* Helmet crest */}
				<path
					d={`M${centerX - shoulderW * 0.08},${baseY - warriorH * 1.0}
						Q${centerX},${baseY - warriorH * 1.18}
						 ${centerX + shoulderW * 0.08},${baseY - warriorH * 1.0}`}
					stroke={accentC}
					strokeWidth="4"
					fill="none"
				/>
				{/* Visor / face area */}
				<path
					d={`M${centerX - shoulderW * 0.22},${baseY - warriorH * 0.98}
						Q${centerX},${baseY - warriorH * 0.88}
						 ${centerX + shoulderW * 0.22},${baseY - warriorH * 0.98}`}
					fill="#1A0A00"
					opacity="0.8"
				/>
				{/* Glowing eyes */}
				<ellipse
					cx={centerX - shoulderW * 0.1}
					cy={baseY - warriorH * 0.99}
					rx="5"
					ry="3"
					fill={eyeC}
					opacity={0.5 + glowIntensity * 0.5}
					filter={`url(#glow-${warrior.country})`}
				/>
				<ellipse
					cx={centerX + shoulderW * 0.1}
					cy={baseY - warriorH * 0.99}
					rx="5"
					ry="3"
					fill={eyeC}
					opacity={0.5 + glowIntensity * 0.5}
					filter={`url(#glow-${warrior.country})`}
				/>
				{/* Weapon - spear */}
				<line
					x1={centerX + shoulderW * 1.1}
					y1={baseY - warriorH * 1.2}
					x2={centerX + shoulderW * 0.85}
					y2={baseY}
					stroke={accentC}
					strokeWidth="3"
					opacity="0.9"
				/>
				<polygon
					points={`${centerX + shoulderW * 1.1},${baseY - warriorH * 1.2}
						${centerX + shoulderW * 1.18},${baseY - warriorH * 1.05}
						${centerX + shoulderW * 1.02},${baseY - warriorH * 1.05}`}
					fill={accentC}
				/>
				{/* Rune symbols on chest */}
				{RUNE_PATHS.slice(0, 1).map((path, i) => (
					<path
						key={i}
						d={path}
						transform={`translate(${centerX - 50},${baseY - warriorH * 0.68}) scale(0.5)`}
						fill="none"
						stroke={accentC}
						strokeWidth="1.5"
						opacity={glowIntensity * 0.8}
						filter={`url(#glow-${warrior.country})`}
					/>
				))}
			</g>

			{/* FELINE FORM */}
			<g opacity={felineOpacity}>
				{/* Body */}
				<ellipse
					cx={centerX}
					cy={baseY - warriorH * 0.35}
					rx={shoulderW * 1.2}
					ry={warriorH * 0.28}
					fill={`url(#fur-${warrior.country})`}
				/>
				{/* Head */}
				<ellipse
					cx={centerX + shoulderW * 0.6}
					cy={baseY - warriorH * 0.62}
					rx={shoulderW * 0.55}
					ry={shoulderW * 0.48}
					fill={`url(#fur-${warrior.country})`}
				/>
				{/* Mane / neck */}
				<ellipse
					cx={centerX + shoulderW * 0.4}
					cy={baseY - warriorH * 0.52}
					rx={shoulderW * 0.45}
					ry={shoulderW * 0.35}
					fill={armorC}
					opacity="0.6"
				/>
				{/* Ears */}
				<polygon
					points={`${centerX + shoulderW * 0.25},${baseY - warriorH * 0.75}
						${centerX + shoulderW * 0.45},${baseY - warriorH * 0.9}
						${centerX + shoulderW * 0.55},${baseY - warriorH * 0.72}`}
					fill={`url(#fur-${warrior.country})`}
				/>
				<polygon
					points={`${centerX + shoulderW * 0.65},${baseY - warriorH * 0.75}
						${centerX + shoulderW * 0.82},${baseY - warriorH * 0.9}
						${centerX + shoulderW * 0.92},${baseY - warriorH * 0.72}`}
					fill={`url(#fur-${warrior.country})`}
				/>
				{/* Eyes */}
				<ellipse
					cx={centerX + shoulderW * 0.4}
					cy={baseY - warriorH * 0.63}
					rx="8"
					ry="6"
					fill={eyeC}
					filter={`url(#glow-${warrior.country})`}
				/>
				<ellipse
					cx={centerX + shoulderW * 0.75}
					cy={baseY - warriorH * 0.63}
					rx="8"
					ry="6"
					fill={eyeC}
					filter={`url(#glow-${warrior.country})`}
				/>
				{/* Pupil slits */}
				<ellipse
					cx={centerX + shoulderW * 0.4}
					cy={baseY - warriorH * 0.63}
					rx="2"
					ry="6"
					fill="#000"
				/>
				<ellipse
					cx={centerX + shoulderW * 0.75}
					cy={baseY - warriorH * 0.63}
					rx="2"
					ry="6"
					fill="#000"
				/>
				{/* Front legs */}
				<path
					d={`M${centerX - shoulderW * 0.4},${baseY - warriorH * 0.15}
						L${centerX - shoulderW * 0.5},${baseY}
						Q${centerX - shoulderW * 0.45},${baseY + 10}
						 ${centerX - shoulderW * 0.3},${baseY}`}
					fill={`url(#fur-${warrior.country})`}
				/>
				<path
					d={`M${centerX + shoulderW * 0.1},${baseY - warriorH * 0.1}
						L${centerX + shoulderW * 0.05},${baseY}
						Q${centerX + shoulderW * 0.1},${baseY + 10}
						 ${centerX + shoulderW * 0.25},${baseY}`}
					fill={`url(#fur-${warrior.country})`}
				/>
				{/* Rear legs */}
				<path
					d={`M${centerX - shoulderW * 0.8},${baseY - warriorH * 0.15}
						L${centerX - shoulderW * 0.9},${baseY}
						Q${centerX - shoulderW * 0.85},${baseY + 10}
						 ${centerX - shoulderW * 0.65},${baseY}`}
					fill={`url(#fur-${warrior.country})`}
				/>
				{/* Tail */}
				<path
					d={`M${centerX - shoulderW * 1.2},${baseY - warriorH * 0.35}
						C${centerX - shoulderW * 1.7},${baseY - warriorH * 0.5}
						 ${centerX - shoulderW * 1.8},${baseY - warriorH * 0.7}
						 ${centerX - shoulderW * 1.5},${baseY - warriorH * 0.8}`}
					stroke={`url(#fur-${warrior.country})`}
					strokeWidth="12"
					fill="none"
					strokeLinecap="round"
				/>
				{/* Spot patterns */}
				{[0, 1, 2, 3, 4, 5].map((i) => {
					const spotsX = centerX + (i % 3 - 1) * shoulderW * 0.6 - shoulderW * 0.2;
					const spotsY = baseY - warriorH * (0.25 + Math.floor(i / 3) * 0.15);
					return (
						<ellipse
							key={i}
							cx={spotsX}
							cy={spotsY}
							rx="8"
							ry="6"
							fill="#1A0A00"
							opacity="0.4"
						/>
					);
				})}
			</g>

			{/* Transformation energy burst */}
			{transformProgress > 0.2 && transformProgress < 0.9 && (
				<g opacity={Math.sin((transformProgress - 0.2) * Math.PI / 0.7)}>
					{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
						const angle = (i / 8) * Math.PI * 2;
						const len = 60 + (transformProgress * 40);
						return (
							<line
								key={i}
								x1={centerX}
								y1={baseY - warriorH * 0.55}
								x2={centerX + Math.cos(angle) * len}
								y2={baseY - warriorH * 0.55 + Math.sin(angle) * len}
								stroke={eyeC}
								strokeWidth="2"
								opacity="0.7"
								filter={`url(#glow-${warrior.country})`}
							/>
						);
					})}
					<circle
						cx={centerX}
						cy={baseY - warriorH * 0.55}
						r={20 + transformProgress * 60}
						fill="none"
						stroke={eyeC}
						strokeWidth="3"
						opacity="0.5"
						filter={`url(#glow-${warrior.country})`}
					/>
				</g>
			)}
		</svg>
	);
};
