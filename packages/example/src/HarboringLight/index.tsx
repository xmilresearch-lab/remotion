import React, {useMemo} from 'react';
import {
	AbsoluteFill,
	Easing,
	interpolate,
	spring,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';

const SCENE_FRAMES = 150; // 5s at 30fps

// ─── Helpers ────────────────────────────────────────────────────────────────

function easeIn(frame: number, start: number, end: number) {
	return interpolate(frame, [start, end], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.quad),
	});
}

function easeOut(frame: number, start: number, end: number) {
	return interpolate(frame, [start, end], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.in(Easing.quad),
	});
}

function sceneFade(frame: number, sceneStart: number, sceneEnd: number) {
	const fadeIn = easeIn(frame, sceneStart, sceneStart + 20);
	const fadeOut = easeOut(frame, sceneEnd - 20, sceneEnd);
	return Math.min(fadeIn, fadeOut);
}

// ─── SVG Elements ────────────────────────────────────────────────────────────

const RobedFigure: React.FC<{
	cx: number;
	cy: number;
	scale?: number;
	glowIntensity?: number;
	armsRaised?: boolean;
}> = ({cx, cy, scale = 1, glowIntensity = 0, armsRaised = false}) => {
	const glowColor = `rgba(255,220,100,${glowIntensity * 0.8})`;
	const bodyColor =
		glowIntensity > 0.5
			? `rgba(255,252,230,${0.6 + glowIntensity * 0.4})`
			: '#1a0d00';
	const hairColor =
		glowIntensity > 0.5 ? 'rgba(255,240,180,0.9)' : '#0d0600';

	const leftArmPath = armsRaised
		? 'M -22 -90 Q -90 -130 -110 -100'
		: 'M -22 -90 Q -70 -40 -60 20';
	const rightArmPath = armsRaised
		? 'M 22 -90 Q 90 -130 110 -100'
		: 'M 22 -90 Q 70 -40 60 20';

	return (
		<g transform={`translate(${cx},${cy}) scale(${scale})`}>
			{/* outer glow halo */}
			{glowIntensity > 0 && (
				<>
					<ellipse
						cx={0}
						cy={-80}
						rx={130}
						ry={180}
						fill={`rgba(255,200,50,${glowIntensity * 0.12})`}
					/>
					<ellipse
						cx={0}
						cy={-80}
						rx={80}
						ry={110}
						fill={`rgba(255,220,100,${glowIntensity * 0.18})`}
					/>
					{/* halo ring */}
					<ellipse
						cx={0}
						cy={-170}
						rx={38}
						ry={8}
						fill="none"
						stroke={`rgba(255,215,0,${glowIntensity * 0.9})`}
						strokeWidth={3}
					/>
				</>
			)}
			{/* head */}
			<ellipse cx={0} cy={-158} rx={22} ry={26} fill={bodyColor} />
			{/* hair */}
			<path
				d="M -18 -148 Q -28 -100 -24 -60"
				stroke={hairColor}
				strokeWidth={7}
				fill="none"
				strokeLinecap="round"
			/>
			<path
				d="M 18 -148 Q 28 -100 24 -60"
				stroke={hairColor}
				strokeWidth={7}
				fill="none"
				strokeLinecap="round"
			/>
			{/* beard */}
			<path
				d="M -12 -138 Q -6 -118 0 -115 Q 6 -118 12 -138"
				stroke={hairColor}
				strokeWidth={5}
				fill={hairColor}
				strokeLinecap="round"
			/>
			{/* robe */}
			<path
				d={`M -22 -132 Q -55 -30 -65 80 L 65 80 Q 55 -30 22 -132 Z`}
				fill={bodyColor}
			/>
			{/* arms */}
			<path
				d={leftArmPath}
				stroke={bodyColor}
				strokeWidth={14}
				fill="none"
				strokeLinecap="round"
			/>
			<path
				d={rightArmPath}
				stroke={bodyColor}
				strokeWidth={14}
				fill="none"
				strokeLinecap="round"
			/>
			{/* belt */}
			<rect
				x={-22}
				y={-55}
				width={44}
				height={7}
				rx={3}
				fill={glowIntensity > 0 ? glowColor : '#0d0600'}
			/>
			{/* feet/sandals */}
			<ellipse cx={-12} cy={82} rx={12} ry={6} fill={bodyColor} />
			<ellipse cx={12} cy={82} rx={12} ry={6} fill={bodyColor} />
		</g>
	);
};

const SoulSilhouette: React.FC<{
	cx: number;
	cy: number;
	scale?: number;
	reachUp?: boolean;
	opacity?: number;
}> = ({cx, cy, scale = 0.7, reachUp = false, opacity = 1}) => {
	const armPath = reachUp
		? 'M -16 -85 Q -40 -130 -55 -120 M 16 -85 Q 40 -130 55 -120'
		: 'M -16 -85 L -35 -55 M 16 -85 L 35 -55';
	return (
		<g transform={`translate(${cx},${cy}) scale(${scale})`} opacity={opacity}>
			<ellipse cx={0} cy={-120} rx={16} ry={18} fill="#0d0800" />
			<path
				d="M -16 -102 Q -40 0 -45 80 L 45 80 Q 40 0 16 -102 Z"
				fill="#0d0800"
			/>
			<path
				d={armPath}
				stroke="#0d0800"
				strokeWidth={10}
				fill="none"
				strokeLinecap="round"
			/>
		</g>
	);
};

const LightRays: React.FC<{
	cx: number;
	cy: number;
	intensity: number;
	color?: string;
	numRays?: number;
	angleOffset?: number;
}> = ({
	cx,
	cy,
	intensity,
	color = 'rgba(255,210,80,',
	numRays = 14,
	angleOffset = 0,
}) => {
	return (
		<>
			{Array.from({length: numRays}, (_, i) => {
				const angle =
					(i / numRays) * Math.PI * 2 + angleOffset + (i % 2) * 0.15;
				const len = 900 + (i % 3) * 180;
				const width = 18 + (i % 4) * 12;
				const x2 = cx + Math.cos(angle) * len;
				const y2 = cy + Math.sin(angle) * len;
				return (
					<line
						key={i}
						x1={cx}
						y1={cy}
						x2={x2}
						y2={y2}
						stroke={`${color}${(0.06 + (i % 3) * 0.03) * intensity})`}
						strokeWidth={width}
					/>
				);
			})}
		</>
	);
};

const FloatingParticles: React.FC<{
	frame: number;
	count: number;
	opacity: number;
	centerX?: number;
	centerY?: number;
	spread?: number;
}> = ({frame, count, opacity, centerX = 960, centerY = 540, spread = 700}) => {
	const particles = useMemo(() => {
		return Array.from({length: count}, (_, i) => {
			const phi = i * 2.399963; // golden angle
			const r = spread * Math.sqrt((i + 0.5) / count);
			const baseX = centerX + Math.cos(phi) * r;
			const baseY = centerY + Math.sin(phi) * r;
			const speed = 0.25 + (i % 7) * 0.08;
			const size = 1.5 + (i % 5) * 1.2;
			const phase = i * 0.4;
			return {baseX, baseY, speed, size, phase};
		});
	}, [count, centerX, centerY, spread]);

	return (
		<>
			{particles.map((p, i) => {
				const y = p.baseY - ((frame * p.speed) % 600);
				const flicker = (Math.sin(frame * 0.12 + p.phase) + 1) / 2;
				const alpha = flicker * opacity * 0.7;
				if (alpha < 0.01) return null;
				return (
					<circle
						key={i}
						cx={p.baseX}
						cy={y}
						r={p.size}
						fill={`rgba(255,215,80,${alpha})`}
					/>
				);
			})}
		</>
	);
};

const CaveWalls: React.FC<{brightness?: number}> = ({brightness = 0}) => {
	const wallColor = `rgb(${10 + brightness * 20},${5 + brightness * 10},0)`;
	return (
		<>
			{/* left wall */}
			<path
				d="M 0 0 L 0 1080 L 320 1080 L 280 900 L 340 750 L 260 600 L 320 400 L 200 200 L 260 0 Z"
				fill={wallColor}
			/>
			{/* right wall */}
			<path
				d="M 1920 0 L 1920 1080 L 1600 1080 L 1640 900 L 1580 750 L 1660 600 L 1600 400 L 1720 200 L 1660 0 Z"
				fill={wallColor}
			/>
			{/* ceiling stalactites */}
			{[200, 380, 560, 740, 900, 1060, 1220, 1400, 1580, 1720].map(
				(x, i) => {
					const h = 60 + (i % 4) * 50;
					return (
						<path
							key={x}
							d={`M ${x - 20} 0 L ${x} ${h} L ${x + 20} 0 Z`}
							fill={wallColor}
						/>
					);
				},
			)}
			{/* floor */}
			<path
				d="M 0 1080 L 0 950 Q 200 920 400 940 Q 600 960 800 935 Q 1000 910 1200 935 Q 1400 960 1600 945 Q 1800 930 1920 950 L 1920 1080 Z"
				fill={wallColor}
			/>
		</>
	);
};

const AncientGate: React.FC<{openAmount: number; brightness: number}> = ({
	openAmount,
	brightness,
}) => {
	const stoneColor = `rgb(${15 + brightness * 30},${8 + brightness * 15},0)`;
	const lightBurst = openAmount;

	// Gate halves move apart
	const leftX = interpolate(openAmount, [0, 1], [0, -160]);
	const rightX = interpolate(openAmount, [0, 1], [0, 160]);

	return (
		<g>
			{/* light pouring through the gate opening */}
			{lightBurst > 0.05 && (
				<>
					<ellipse
						cx={960}
						cy={540}
						rx={100 + lightBurst * 300}
						ry={150 + lightBurst * 250}
						fill={`rgba(255,230,100,${lightBurst * 0.4})`}
					/>
					<ellipse
						cx={960}
						cy={540}
						rx={40 + lightBurst * 150}
						ry={60 + lightBurst * 120}
						fill={`rgba(255,245,200,${lightBurst * 0.6})`}
					/>
				</>
			)}
			{/* arch frame */}
			<path
				d="M 660 900 L 660 500 Q 660 300 960 280 Q 1260 300 1260 500 L 1260 900 Z"
				fill={stoneColor}
				stroke={`rgba(80,40,0,0.8)`}
				strokeWidth={8}
			/>
			{/* gate opening */}
			<path
				d="M 720 900 L 720 520 Q 720 360 960 340 Q 1200 360 1200 520 L 1200 900 Z"
				fill="rgba(0,0,0,0.95)"
			/>
			{/* left gate door */}
			<g transform={`translate(${leftX}, 0)`}>
				<path
					d="M 720 900 L 720 520 Q 720 380 840 360 L 840 900 Z"
					fill={`rgb(${20 + brightness * 25},${10 + brightness * 12},0)`}
					stroke="rgba(60,30,0,0.7)"
					strokeWidth={4}
				/>
				{/* chain hanging from left door */}
				{[0, 1, 2].map((j) => (
					<rect
						key={j}
						x={760 + j * 0}
						y={500 + j * 40}
						width={12}
						height={30}
						rx={4}
						fill={`rgba(100,60,0,${1 - openAmount})`}
						transform={`rotate(${j * 15 * openAmount},760,500)`}
					/>
				))}
			</g>
			{/* right gate door */}
			<g transform={`translate(${rightX}, 0)`}>
				<path
					d="M 1080 360 Q 1200 380 1200 520 L 1200 900 L 1080 900 Z"
					fill={`rgb(${20 + brightness * 25},${10 + brightness * 12},0)`}
					stroke="rgba(60,30,0,0.7)"
					strokeWidth={4}
				/>
				{[0, 1, 2].map((j) => (
					<rect
						key={j}
						x={1148}
						y={500 + j * 40}
						width={12}
						height={30}
						rx={4}
						fill={`rgba(100,60,0,${1 - openAmount})`}
						transform={`rotate(${-j * 15 * openAmount},1160,500)`}
					/>
				))}
			</g>
			{/* stone decorations on arch */}
			{[-60, 0, 60].map((offset, i) => (
				<ellipse
					key={i}
					cx={960 + offset * 2}
					cy={310 + Math.abs(offset) * 0.4}
					rx={18}
					ry={14}
					fill={`rgb(${25 + brightness * 20},${12 + brightness * 10},0)`}
					stroke="rgba(60,30,0,0.5)"
					strokeWidth={2}
				/>
			))}
		</g>
	);
};

const Caption: React.FC<{text: string; opacity: number; title: string}> = ({
	text,
	opacity,
	title,
}) => (
	<>
		{/* caption bar at bottom */}
		<rect
			x={0}
			y={900}
			width={1920}
			height={180}
			fill={`rgba(0,0,0,${opacity * 0.75})`}
		/>
		{/* beat title */}
		<text
			x={960}
			y={940}
			textAnchor="middle"
			fontFamily="Georgia, serif"
			fontSize={28}
			fontWeight="bold"
			letterSpacing={4}
			fill={`rgba(255,210,80,${opacity})`}
			style={{textTransform: 'uppercase'}}
		>
			{title}
		</text>
		{/* caption text */}
		<text
			x={960}
			y={978}
			textAnchor="middle"
			fontFamily="Georgia, serif"
			fontSize={22}
			fill={`rgba(255,245,220,${opacity * 0.9})`}
		>
			{text.split('\n')[0]}
		</text>
		{text.split('\n')[1] && (
			<text
				x={960}
				y={1010}
				textAnchor="middle"
				fontFamily="Georgia, serif"
				fontSize={22}
				fill={`rgba(255,245,220,${opacity * 0.9})`}
			>
				{text.split('\n')[1]}
			</text>
		)}
	</>
);

// ─── Scene Components ─────────────────────────────────────────────────────────

// Scene 1: Descent into the deep
const Scene1: React.FC<{sf: number; fade: number}> = ({sf, fade}) => {
	const descend = interpolate(sf, [0, 120], [0, 1], {
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.cubic),
	});
	const glowPulse = interpolate(
		Math.sin(sf * 0.08),
		[-1, 1],
		[0.25, 0.45],
	);
	const figY = interpolate(descend, [0, 1], [150, 420]);
	const lightRadius = interpolate(descend, [0, 1], [80, 160]);

	return (
		<g opacity={fade}>
			<CaveWalls brightness={10} />
			{/* ambient cave glow from below */}
			<ellipse
				cx={960}
				cy={1200}
				rx={400}
				ry={300}
				fill="rgba(80,40,0,0.3)"
			/>
			{/* light emanating from figure */}
			<radialGradient id="s1glow" cx="50%" cy="0%" r="100%">
				<stop offset="0%" stopColor={`rgba(255,200,80,${glowPulse})`} />
				<stop offset="100%" stopColor="rgba(0,0,0,0)" />
			</radialGradient>
			<ellipse
				cx={960}
				cy={figY}
				rx={lightRadius * 2.5}
				ry={lightRadius * 1.8}
				fill={`rgba(255,180,50,${glowPulse * 0.25})`}
			/>
			<ellipse
				cx={960}
				cy={figY}
				rx={lightRadius}
				ry={lightRadius * 0.8}
				fill={`rgba(255,220,100,${glowPulse * 0.4})`}
			/>
			<RobedFigure
				cx={960}
				cy={figY}
				scale={1.4}
				glowIntensity={glowPulse * 1.5}
				armsRaised={false}
			/>
			<FloatingParticles
				frame={sf}
				count={18}
				opacity={0.5}
				centerX={960}
				centerY={figY}
				spread={350}
			/>
			<Caption
				title="The Descent"
				text={
					'Jesus descends through ancient glowing caverns\nbeneath the earth after His sacrifice.'
				}
				opacity={easeIn(sf, 50, 90)}
			/>
		</g>
	);
};

// Scene 2: Bound souls witness the light
const Scene2: React.FC<{sf: number; fade: number}> = ({sf, fade}) => {
	const lightExpand = interpolate(sf, [0, 100], [0, 1], {
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.cubic),
	});
	const glow = 0.5 + lightExpand * 0.3;

	const soulPositions = [
		{x: 400, reachUp: false},
		{x: 550, reachUp: true},
		{x: 700, reachUp: false},
		{x: 850, reachUp: true},
		{x: 1070, reachUp: true},
		{x: 1220, reachUp: false},
		{x: 1370, reachUp: true},
		{x: 1520, reachUp: false},
	];

	return (
		<g opacity={fade}>
			<CaveWalls brightness={15} />
			{/* light burst from upper center */}
			<LightRays
				cx={960}
				cy={-80}
				intensity={lightExpand}
				numRays={16}
				angleOffset={Math.PI / 2}
			/>
			<ellipse
				cx={960}
				cy={-80}
				rx={300 * lightExpand}
				ry={400 * lightExpand}
				fill={`rgba(255,230,100,${lightExpand * 0.35})`}
			/>
			<ellipse
				cx={960}
				cy={0}
				rx={200 * lightExpand}
				ry={280 * lightExpand}
				fill={`rgba(255,240,160,${lightExpand * 0.25})`}
			/>
			{/* divine figure above, partially visible */}
			<RobedFigure
				cx={960}
				cy={80}
				scale={1.5}
				glowIntensity={glow}
				armsRaised
			/>
			{/* bound souls below */}
			{soulPositions.map((s, i) => {
				const delay = i * 8;
				const soulOpacity = easeIn(sf, delay, delay + 40);
				return (
					<SoulSilhouette
						key={i}
						cx={s.x}
						cy={820}
						scale={0.6 + (i % 3) * 0.1}
						reachUp={s.reachUp}
						opacity={soulOpacity}
					/>
				);
			})}
			<FloatingParticles
				frame={sf}
				count={24}
				opacity={0.6}
				centerX={960}
				centerY={300}
				spread={600}
			/>
			<Caption
				title="The Revelation"
				text={
					'Bound souls witness radiant holy light piercing endless shadows.\nHope awakens in hearts long lost to darkness.'
				}
				opacity={easeIn(sf, 50, 90)}
			/>
		</g>
	);
};

// Scene 3: Ancient gates tremble open
const Scene3: React.FC<{sf: number; fade: number}> = ({sf, fade}) => {
	const shakeAmt = interpolate(sf, [0, 40, 80, 120], [0, 1, 0.3, 0], {
		extrapolateRight: 'clamp',
	});
	const shakeX = Math.sin(sf * 1.8) * shakeAmt * 8;
	const openAmount = interpolate(sf, [40, 130], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.cubic),
	});
	const brightness = interpolate(sf, [40, 130], [15, 60], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	return (
		<g opacity={fade}>
			<CaveWalls brightness={brightness * 0.4} />
			<g transform={`translate(${shakeX}, 0)`}>
				<AncientGate openAmount={openAmount} brightness={brightness * 0.5} />
			</g>
			<LightRays
				cx={960}
				cy={540}
				intensity={openAmount * 0.8}
				numRays={20}
			/>
			{/* chain fragments falling */}
			{openAmount > 0.3 &&
				[0, 1, 2, 3].map((i) => {
					const fallProgress = interpolate(
						sf,
						[40 + i * 10, 140],
						[0, 1],
						{extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
					);
					return (
						<g
							key={i}
							transform={`translate(${860 + i * 55}, ${
								700 + fallProgress * 300
							}) rotate(${fallProgress * 180 * (i % 2 === 0 ? 1 : -1)})`}
						>
							<rect
								x={-8}
								y={-20}
								width={16}
								height={40}
								rx={6}
								fill="rgba(80,50,10,0.9)"
							/>
							<rect
								x={-8}
								y={10}
								width={16}
								height={30}
								rx={6}
								fill="rgba(80,50,10,0.7)"
							/>
						</g>
					);
				})}
			<FloatingParticles
				frame={sf}
				count={30}
				opacity={openAmount}
				centerX={960}
				centerY={540}
				spread={500}
			/>
			<Caption
				title="The Gates Open"
				text={
					"Ancient gates tremble open as heavenly winds swirl.\nChains fall, and the way to freedom is made."
				}
				opacity={easeIn(sf, 40, 80)}
			/>
		</g>
	);
};

// Scene 4: Jesus comforts souls
const Scene4: React.FC<{sf: number; fade: number}> = ({sf, fade}) => {
	const warmth = interpolate(sf, [0, 120], [0.7, 1], {
		extrapolateRight: 'clamp',
	});
	const pulse = (Math.sin(sf * 0.1) + 1) / 2;
	const soulPositions = [
		{x: 560, y: 720, scale: 0.65, reach: false},
		{x: 680, y: 740, scale: 0.72, reach: true},
		{x: 790, y: 710, scale: 0.68, reach: false},
		{x: 1130, y: 710, scale: 0.68, reach: true},
		{x: 1250, y: 730, scale: 0.72, reach: false},
		{x: 1360, y: 720, scale: 0.65, reach: true},
	];

	return (
		<g opacity={fade}>
			<CaveWalls brightness={warmth * 50} />
			{/* warm golden background glow */}
			<ellipse
				cx={960}
				cy={580}
				rx={600}
				ry={500}
				fill={`rgba(255,180,40,${warmth * 0.18})`}
			/>
			<ellipse
				cx={960}
				cy={580}
				rx={300}
				ry={250}
				fill={`rgba(255,210,80,${(0.2 + pulse * 0.1) * warmth})`}
			/>
			<LightRays cx={960} cy={540} intensity={warmth * 0.55} numRays={12} />
			{soulPositions.map((s, i) => {
				const delay = i * 12;
				const opacity = easeIn(sf, delay, delay + 50);
				return (
					<SoulSilhouette
						key={i}
						cx={s.x}
						cy={s.y}
						scale={s.scale}
						reachUp={s.reach}
						opacity={opacity}
					/>
				);
			})}
			{/* Jesus in center reaching out */}
			<RobedFigure
				cx={960}
				cy={560}
				scale={1.55}
				glowIntensity={warmth}
				armsRaised
			/>
			<FloatingParticles
				frame={sf}
				count={28}
				opacity={warmth * 0.8}
				centerX={960}
				centerY={540}
				spread={700}
			/>
			<Caption
				title="The Comfort"
				text={
					'Jesus comforts imprisoned spirits with compassion, hope,\nand victorious presence. He speaks love, and wounds are healed.'
				}
				opacity={easeIn(sf, 40, 80)}
			/>
		</g>
	);
};

// Scene 5: Light floods everything
const Scene5: React.FC<{sf: number; fade: number}> = ({sf, fade}) => {
	const floodProgress = interpolate(sf, [0, 130], [0, 1], {
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.cubic),
	});
	const pulse = (Math.sin(sf * 0.12) + 1) / 2;
	const darkRadius = interpolate(floodProgress, [0, 1], [1920, 0]);
	const lightRadius = interpolate(floodProgress, [0, 1], [200, 1800]);

	return (
		<g opacity={fade}>
			<CaveWalls brightness={floodProgress * 80} />
			{/* golden wave from center */}
			<ellipse
				cx={960}
				cy={540}
				rx={lightRadius}
				ry={lightRadius * 0.7}
				fill={`rgba(255,200,60,${0.35 * floodProgress})`}
			/>
			<ellipse
				cx={960}
				cy={540}
				rx={lightRadius * 0.55}
				ry={lightRadius * 0.38}
				fill={`rgba(255,230,120,${0.4 * floodProgress})`}
			/>
			<ellipse
				cx={960}
				cy={540}
				rx={lightRadius * 0.25}
				ry={lightRadius * 0.18}
				fill={`rgba(255,248,200,${0.6 * floodProgress})`}
			/>
			<LightRays
				cx={960}
				cy={540}
				intensity={floodProgress}
				numRays={24}
				angleOffset={sf * 0.005}
			/>
			{/* dark vignette retreating */}
			<ellipse
				cx={960}
				cy={540}
				rx={darkRadius}
				ry={darkRadius * 0.75}
				fill="none"
				stroke={`rgba(0,0,0,${0.6 * (1 - floodProgress)})`}
				strokeWidth={300}
			/>
			<RobedFigure
				cx={960}
				cy={500}
				scale={1.6}
				glowIntensity={0.9 + pulse * 0.1}
				armsRaised
			/>
			<FloatingParticles
				frame={sf}
				count={40}
				opacity={floodProgress * 0.9}
				centerX={960}
				centerY={540}
				spread={900}
			/>
			<Caption
				title="The Flood of Light"
				text={
					'Darkness retreats while golden light floods forgotten chambers.\nEvery corner is touched by divine glory.'
				}
				opacity={easeIn(sf, 20, 60)}
			/>
		</g>
	);
};

// Scene 6: Souls ascend to glory
const Scene6: React.FC<{sf: number; fade: number; fps: number}> = ({
	sf,
	fade,
	fps,
}) => {
	const ascendProgress = interpolate(sf, [0, 140], [0, 1], {
		extrapolateRight: 'clamp',
		easing: Easing.inOut(Easing.cubic),
	});
	const heavenBrightness = spring({
		frame: sf,
		fps,
		config: {damping: 80, stiffness: 10, mass: 1},
		from: 0,
		to: 1,
	});

	const ascendingPositions = [
		{x: 700, delay: 0},
		{x: 820, delay: 10},
		{x: 960, delay: 5},
		{x: 1100, delay: 15},
		{x: 1220, delay: 8},
		{x: 600, delay: 20},
		{x: 1350, delay: 12},
	];

	return (
		<g opacity={fade}>
			{/* heavenly sky background */}
			<rect
				x={0}
				y={0}
				width={1920}
				height={1080}
				fill={`rgba(255,230,120,${heavenBrightness * 0.5})`}
			/>
			<CaveWalls brightness={Math.min(100, ascendProgress * 120)} />
			{/* divine opening at top */}
			<ellipse
				cx={960}
				cy={0}
				rx={500 * heavenBrightness}
				ry={350 * heavenBrightness}
				fill={`rgba(255,255,230,${heavenBrightness * 0.8})`}
			/>
			<ellipse
				cx={960}
				cy={0}
				rx={300 * heavenBrightness}
				ry={200 * heavenBrightness}
				fill={`rgba(255,255,255,${heavenBrightness * 0.9})`}
			/>
			<LightRays
				cx={960}
				cy={-100}
				intensity={ascendProgress * 0.9}
				numRays={20}
				angleOffset={Math.PI / 2}
				color="rgba(255,240,160,"
			/>
			{/* ascending souls */}
			{ascendingPositions.map((s, i) => {
				const delay = s.delay;
				const p = interpolate(sf, [delay, 140], [0, 1], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
					easing: Easing.inOut(Easing.cubic),
				});
				const y = interpolate(p, [0, 1], [820, -100]);
				const soulOpacity = interpolate(p, [0, 0.1, 0.85, 1], [0, 1, 1, 0]);
				return (
					<SoulSilhouette
						key={i}
						cx={s.x}
						cy={y}
						scale={0.55 + (i % 3) * 0.1}
						reachUp
						opacity={soulOpacity}
					/>
				);
			})}
			{/* Jesus leading the ascent */}
			<RobedFigure
				cx={960}
				cy={interpolate(ascendProgress, [0, 1], [520, 60])}
				scale={1.5}
				glowIntensity={0.85 + ascendProgress * 0.15}
				armsRaised
			/>
			<FloatingParticles
				frame={sf}
				count={50}
				opacity={ascendProgress}
				centerX={960}
				centerY={200}
				spread={800}
			/>
			<Caption
				title="The Ascent"
				text={
					'Redeemed souls ascend joyfully behind Christ toward eternal heavenly dawn.\nFreedom, peace, and everlasting life begin.'
				}
				opacity={easeIn(sf, 20, 60)}
			/>
		</g>
	);
};

// ─── Main Title Card ──────────────────────────────────────────────────────────

const TitleCard: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
	const opacity = interpolate(
		frame,
		[0, 20, 110, 130],
		[0, 1, 1, 0],
		{extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
	);

	const titleScale = spring({
		frame,
		fps,
		config: {damping: 15, stiffness: 60, mass: 0.8},
		from: 0.8,
		to: 1,
	});

	return (
		<g opacity={opacity}>
			<rect x={0} y={0} width={1920} height={1080} fill="rgba(0,0,0,0.88)" />
			{/* ornamental lines */}
			<line
				x1={500}
				y1={380}
				x2={1420}
				y2={380}
				stroke="rgba(255,200,60,0.6)"
				strokeWidth={1}
			/>
			<line
				x1={500}
				y1={700}
				x2={1420}
				y2={700}
				stroke="rgba(255,200,60,0.6)"
				strokeWidth={1}
			/>
			<g transform={`translate(960,530) scale(${titleScale}) translate(-960,-530)`}>
				<text
					x={960}
					y={470}
					textAnchor="middle"
					fontFamily="Georgia, 'Times New Roman', serif"
					fontSize={90}
					fontWeight="bold"
					letterSpacing={8}
					fill="rgba(255,215,0,0.95)"
				>
					THE HARBORING
				</text>
				<text
					x={960}
					y={570}
					textAnchor="middle"
					fontFamily="Georgia, 'Times New Roman', serif"
					fontSize={90}
					fontWeight="bold"
					letterSpacing={8}
					fill="rgba(255,215,0,0.95)"
				>
					LIGHT BELOW
				</text>
				<text
					x={960}
					y={640}
					textAnchor="middle"
					fontFamily="Georgia, 'Times New Roman', serif"
					fontSize={26}
					letterSpacing={5}
					fill="rgba(255,240,180,0.8)"
				>
					A STORY OF HOPE, REDEMPTION &amp; DIVINE LOVE
				</text>
			</g>
			{/* cross symbol */}
			<g transform="translate(960,400)">
				<rect
					x={-3}
					y={-28}
					width={6}
					height={56}
					fill="rgba(255,215,0,0.7)"
				/>
				<rect
					x={-18}
					y={-3}
					width={36}
					height={6}
					fill="rgba(255,215,0,0.7)"
				/>
			</g>
		</g>
	);
};

// ─── Root Component ───────────────────────────────────────────────────────────

export const HarboringLight: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();

	const TITLE_FRAMES = 130;
	const contentFrame = frame - TITLE_FRAMES;

	const s1Fade = sceneFade(contentFrame, 0 * SCENE_FRAMES, 1 * SCENE_FRAMES);
	const s2Fade = sceneFade(contentFrame, 1 * SCENE_FRAMES, 2 * SCENE_FRAMES);
	const s3Fade = sceneFade(contentFrame, 2 * SCENE_FRAMES, 3 * SCENE_FRAMES);
	const s4Fade = sceneFade(contentFrame, 3 * SCENE_FRAMES, 4 * SCENE_FRAMES);
	const s5Fade = sceneFade(contentFrame, 4 * SCENE_FRAMES, 5 * SCENE_FRAMES);
	const s6Fade = sceneFade(contentFrame, 5 * SCENE_FRAMES, 6 * SCENE_FRAMES);

	// Global dark vignette
	const vignetteOpacity = 0.45;

	// Overall background darkness (lightens as story progresses)
	const bgBrightness = interpolate(
		Math.max(0, contentFrame),
		[0, 6 * SCENE_FRAMES],
		[0, 35],
		{extrapolateRight: 'clamp'},
	);

	return (
		<AbsoluteFill
			style={{
				backgroundColor: `rgb(${bgBrightness * 0.3},${bgBrightness * 0.15},0)`,
			}}
		>
			<svg
				width={width}
				height={height}
				viewBox={`0 0 ${width} ${height}`}
				style={{position: 'absolute', top: 0, left: 0}}
			>
				<defs>
					<radialGradient id="vignette" cx="50%" cy="50%" r="70%">
						<stop offset="30%" stopColor="rgba(0,0,0,0)" />
						<stop
							offset="100%"
							stopColor={`rgba(0,0,0,${vignetteOpacity})`}
						/>
					</radialGradient>
				</defs>

				{/* Background rect */}
				<rect
					x={0}
					y={0}
					width={1920}
					height={1080}
					fill={`rgb(${bgBrightness * 0.3},${bgBrightness * 0.15},0)`}
				/>

				{/* Scenes */}
				{s1Fade > 0 && (
					<Scene1 sf={contentFrame - 0 * SCENE_FRAMES} fade={s1Fade} />
				)}
				{s2Fade > 0 && (
					<Scene2 sf={contentFrame - 1 * SCENE_FRAMES} fade={s2Fade} />
				)}
				{s3Fade > 0 && (
					<Scene3 sf={contentFrame - 2 * SCENE_FRAMES} fade={s3Fade} />
				)}
				{s4Fade > 0 && (
					<Scene4 sf={contentFrame - 3 * SCENE_FRAMES} fade={s4Fade} />
				)}
				{s5Fade > 0 && (
					<Scene5 sf={contentFrame - 4 * SCENE_FRAMES} fade={s5Fade} />
				)}
				{s6Fade > 0 && (
					<Scene6
						sf={contentFrame - 5 * SCENE_FRAMES}
						fade={s6Fade}
						fps={fps}
					/>
				)}

				{/* Vignette overlay */}
				<rect
					x={0}
					y={0}
					width={1920}
					height={1080}
					fill="url(#vignette)"
				/>

				{/* Title card rendered last (on top) */}
				{frame < TITLE_FRAMES + 10 && (
					<TitleCard frame={frame} fps={fps} />
				)}
			</svg>
		</AbsoluteFill>
	);
};
