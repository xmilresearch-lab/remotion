import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Finale} from './Finale';
import {Intro} from './Intro';
import {WarriorScene} from './WarriorScene';
import {
	FINALE_FRAMES,
	FRAMES_PER_WARRIOR,
	INTRO_FRAMES,
	WARRIORS,
} from './data';

export const FantasyWorldUniverse: React.FC = () => {
	const frame = useCurrentFrame();
	void frame; // used for re-render

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{/* Intro sequence */}
			<Sequence from={0} durationInFrames={INTRO_FRAMES}>
				<Intro />
			</Sequence>

			{/* Individual warrior sequences */}
			{WARRIORS.map((warrior, index) => {
				const startFrame = INTRO_FRAMES + index * FRAMES_PER_WARRIOR;
				return (
					<Sequence
						key={warrior.country}
						from={startFrame}
						durationInFrames={FRAMES_PER_WARRIOR}
					>
						<WarriorScene warrior={warrior} index={index} />
					</Sequence>
				);
			})}

			{/* Grand finale */}
			<Sequence
				from={INTRO_FRAMES + WARRIORS.length * FRAMES_PER_WARRIOR}
				durationInFrames={FINALE_FRAMES}
			>
				<Finale />
			</Sequence>
		</AbsoluteFill>
	);
};
