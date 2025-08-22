'use client';

import { useRef, useState, Suspense, useMemo, type ChangeEvent } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { CanvasTexture } from 'three';

const emojis = [
	{
		name: 'Smiley',
		emoji: '😊',
		animation: 'blink',
		description: 'Blinking happy face'
	},
	{
		name: 'Heart Eyes',
		emoji: '😍',
		animation: 'heartPulse',
		description: 'Pulsing heart eyes'
	},
	{
		name: 'Fire',
		emoji: '🔥',
		animation: 'flicker',
		description: 'Flickering flames'
	},
	{
		name: 'Star',
		emoji: '⭐',
		animation: 'twinkle',
		description: 'Twinkling star'
	},
	{
		name: 'Lightning',
		emoji: '⚡',
		animation: 'flash',
		description: 'Flashing lightning'
	},
	{
		name: 'Rainbow',
		emoji: '🌈',
		animation: 'shimmer',
		description: 'Shimmering rainbow'
	},
	{
		name: 'Rocket',
		emoji: '🚀',
		animation: 'shake',
		description: 'Shaking rocket'
	},
	{
		name: 'Diamond',
		emoji: '💎',
		animation: 'sparkle',
		description: 'Sparkling diamond'
	},
	{
		name: 'Crown',
		emoji: '👑',
		animation: 'glow',
		description: 'Glowing crown'
	},
	{
		name: 'Alien',
		emoji: '👽',
		animation: 'wobble',
		description: 'Wobbling alien'
	}
];

interface SphereProps {
	selectedEmoji: any;
	animationSpeed: number;
	sphereColor: string;
	isRotating: boolean;
	scale: number;
	imageTexture: CanvasTexture | null;
}

function createEmojiTexture(emoji: string, size = 512, scale = 1) {
	const canvas = document.createElement('canvas');
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext('2d')!;

	// Black background
	ctx.fillStyle = '#000000';
	ctx.fillRect(0, 0, size, size);

	// Draw emoji
	const fontSize = size * 0.6 * scale;
	ctx.font = `${fontSize}px Arial, sans-serif`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.fillStyle = '#ffffff';

	// Add glow effect
	ctx.shadowColor = '#ffffff';
	ctx.shadowBlur = 20;
	ctx.fillText(emoji, size / 2, size / 2);

	// Create and return the texture
	const texture = new CanvasTexture(canvas);
	texture.needsUpdate = true;
	return texture;
}

function AnimatedSphere({
	selectedEmoji,
	animationSpeed,
	sphereColor,
	isRotating,
	scale,
	imageTexture
}: SphereProps) {
	const sphereRef = useRef<any>(null);
	const materialRef = useRef<any>(null);
	const glowRef = useRef<any>(null);

	// Create emoji texture
	const emojiTexture = useMemo(() => {
		return createEmojiTexture(selectedEmoji.emoji, 512, scale);
	}, [selectedEmoji.emoji, scale]);
	const texture = imageTexture || emojiTexture;

	useFrame((state) => {
		const time = state.clock.elapsedTime;

		// Rotate the sphere
		if (sphereRef.current && isRotating) {
			sphereRef.current.rotation.y = time * 0.3 * animationSpeed;
			sphereRef.current.rotation.x = Math.sin(time * 0.2) * 0.1;
		}

		// Animate material properties based on emoji type
		if (materialRef.current) {
			const baseIntensity = 0.3;
			let intensity = baseIntensity;

			switch (selectedEmoji.animation) {
				case 'blink':
					intensity = baseIntensity + Math.sin(time * 3 * animationSpeed) * 0.2;
					break;
				case 'heartPulse':
					intensity = baseIntensity + (Math.sin(time * 4 * animationSpeed) + 1) * 0.3;
					break;
				case 'flicker':
					intensity = baseIntensity + Math.random() * 0.4 * animationSpeed;
					break;
				case 'twinkle':
					intensity = baseIntensity + (Math.sin(time * 5 * animationSpeed) + 1) * 0.4;
					break;
				case 'flash':
					intensity = baseIntensity + (Math.sin(time * 6 * animationSpeed) > 0.8 ? 0.8 : 0);
					break;
				case 'shimmer':
					intensity =
						baseIntensity +
						(Math.sin(time * 2 * animationSpeed) + Math.cos(time * 3 * animationSpeed)) * 0.2;
					break;
				case 'shake':
					if (sphereRef.current) {
						sphereRef.current.position.x = Math.sin(time * 10 * animationSpeed) * 0.05;
						sphereRef.current.position.z = Math.cos(time * 12 * animationSpeed) * 0.05;
					}
					break;
				case 'sparkle':
					intensity =
						baseIntensity +
						(Math.sin(time * 4 * animationSpeed) * Math.cos(time * 6 * animationSpeed) + 1) * 0.3;
					break;
				case 'glow':
					intensity = baseIntensity + (Math.sin(time * 1.5 * animationSpeed) + 1) * 0.4;
					break;
				case 'wobble':
					if (sphereRef.current) {
						sphereRef.current.scale.setScalar(1 + Math.sin(time * 3 * animationSpeed) * 0.1);
					}
					break;
			}

			materialRef.current.emissiveIntensity = Math.max(0, intensity);
		}

		// Animate the glow
		if (glowRef.current) {
			const glowPulse = 0.1 + Math.sin(time * 2 * animationSpeed) * 0.1;
			glowRef.current.material.opacity = glowPulse;
		}
	});

	return (
		<group>
			{/* Main Sphere with Emoji Texture */}
			<mesh ref={sphereRef} position={[0, 0, 0]}>
				<sphereGeometry args={[2.5, 64, 64]} />
				<meshStandardMaterial
					ref={materialRef}
					color="#ffffff"
					metalness={0.8}
					roughness={0.2}
					emissive={sphereColor}
					emissiveIntensity={0.3}
					map={texture}
					transparent={true}
				/>
			</mesh>

			{/* Outer Glow */}
			<mesh ref={glowRef}>
				<sphereGeometry args={[2.7, 32, 32]} />
				<meshBasicMaterial color={sphereColor} transparent opacity={0.1} side={2} />
			</mesh>

			{/* LED Grid Effect */}
			<mesh>
				<sphereGeometry args={[2.52, 32, 32]} />
				<meshBasicMaterial color="#ffffff" transparent opacity={0.03} wireframe />
			</mesh>

			{/* Inner Core */}
			<mesh>
				<sphereGeometry args={[2.3, 16, 16]} />
				<meshBasicMaterial color={sphereColor} transparent opacity={0.6} />
			</mesh>
		</group>
	);
}

function Scene({
	selectedEmoji,
	animationSpeed,
	sphereColor,
	isRotating,
	scale,
	imageTexture
}: SphereProps) {
	return (
		<>
			<Environment preset="night" />
			<ambientLight intensity={0.2} />
			<directionalLight position={[10, 10, 5]} intensity={0.8} />
			<pointLight position={[0, 0, 10]} intensity={1} color="#ffffff" />
			<pointLight position={[-5, -5, -5]} intensity={0.6} color={sphereColor} />
			<spotLight position={[0, 10, 0]} intensity={0.8} color={sphereColor} angle={0.3} />

			<AnimatedSphere
				selectedEmoji={selectedEmoji}
				animationSpeed={animationSpeed}
				sphereColor={sphereColor}
				isRotating={isRotating}
				scale={scale}
				imageTexture={imageTexture}
			/>
		</>
	);
}

export default function VegasSphere() {
	const [selectedEmoji, setSelectedEmoji] = useState(emojis[0]);
	const [animationSpeed, setAnimationSpeed] = useState(1);
	const [sphereColor, setSphereColor] = useState('#1a1a2e');
	const [isRotating, setIsRotating] = useState(true);
	const [scale, setScale] = useState(1);
	const [imageTexture, setImageTexture] = useState<CanvasTexture | null>(null);

	const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		const img = new Image();
		img.onload = () => {
			const texture = new CanvasTexture(img);
			texture.needsUpdate = true;
			setImageTexture(texture);
		};
		img.src = URL.createObjectURL(file);
	};

	const colors = [
		{ name: 'Vegas Blue', value: '#1a1a2e' },
		{ name: 'Electric Blue', value: '#0f3460' },
		{ name: 'Neon Purple', value: '#533483' },
		{ name: 'Hot Pink', value: '#e94560' },
		{ name: 'Cyber Green', value: '#16213e' },
		{ name: 'Gold Rush', value: '#f39c12' }
	];

	return (
		<div className="flex h-screen w-full bg-gradient-to-b from-gray-900 to-black">
			{/* 3D Scene */}
			<div className="relative flex-1">
				<Canvas
					camera={{
						position: [0, 0, 8],
						fov: 50,
						near: 0.1,
						far: 1000
					}}
					gl={{ antialias: true, alpha: false }}
				>
					<Suspense fallback={null}>
						<Scene
							selectedEmoji={selectedEmoji}
							animationSpeed={animationSpeed}
							sphereColor={sphereColor}
							isRotating={isRotating}
							scale={scale}
							imageTexture={imageTexture}
						/>
						<OrbitControls
							enableZoom={true}
							enablePan={true}
							minDistance={4}
							maxDistance={20}
							autoRotate={false}
						/>
					</Suspense>
				</Canvas>

				{/* Vegas-style title overlay */}
				<div className="absolute top-4 left-4 text-white">
					<h1 className="bg-gradient-to-r from-yellow-400 to-red-500 bg-clip-text text-4xl font-bold text-transparent">
						VEGAS SPHERE
					</h1>
					<p className="text-sm opacity-70">Interactive LED Display Simulator</p>
				</div>

				{/* Current emoji info */}
				<div className="absolute bottom-4 left-4 rounded-lg bg-black/50 p-3 text-white backdrop-blur-sm">
					<div className="flex items-center gap-3">
						<span className="text-2xl">{imageTexture ? '🖼️' : selectedEmoji.emoji}</span>
						<div>
							<p className="font-semibold">{imageTexture ? 'Custom Image' : selectedEmoji.name}</p>
							<p className="text-xs opacity-70">
								{imageTexture ? 'Uploaded PNG texture' : selectedEmoji.description}
							</p>
						</div>
					</div>
				</div>

				{/* Animation indicator */}
				<div className="absolute top-4 right-4 rounded-lg bg-black/50 p-2 text-white backdrop-blur-sm">
					<div className="flex items-center gap-2">
						<div className="h-2 w-2 animate-pulse rounded-full bg-green-400"></div>
						<span className="text-sm">LIVE</span>
					</div>
				</div>
			</div>

			{/* Control Panel */}
			<div className="w-80 overflow-y-auto border-l border-gray-700 bg-gray-900/95 p-6 backdrop-blur-sm">
				<div className="rounded-lg border border-gray-600 bg-gray-800/90 shadow-2xl">
					<div className="border-b border-gray-600 p-4">
						<h2 className="flex items-center gap-2 text-lg font-semibold text-white">
							🎰 Sphere Controls
						</h2>
					</div>
					<div className="space-y-6 p-6">
						{/* Emoji Selection */}
						<div className="space-y-3">
							<label className="block font-medium text-white">Display Content</label>
							<select
								value={selectedEmoji.name}
								onChange={(e) => {
									const emoji = emojis.find((em) => em.name === e.target.value);
									if (emoji) setSelectedEmoji(emoji);
									setImageTexture(null);
								}}
								className="h-12 w-full rounded-md border border-gray-500 bg-gray-700 px-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
							>
								{emojis.map((emoji) => (
									<option key={emoji.name} value={emoji.name}>
										{emoji.emoji} {emoji.name} - {emoji.description}
									</option>
								))}
							</select>

							<input
								type="file"
								accept="image/png"
								onChange={handleImageUpload}
								className="w-full cursor-pointer rounded-md border border-gray-500 bg-gray-700 p-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
							/>
						</div>

						{/* Animation Speed */}
						<div className="space-y-3">
							<label className="block font-medium text-white">
								Animation Speed:{' '}
								<span className="text-yellow-400">{animationSpeed.toFixed(1)}x</span>
							</label>
							<input
								type="range"
								min="0.1"
								max="3"
								step="0.1"
								value={animationSpeed}
								onChange={(e) => setAnimationSpeed(Number.parseFloat(e.target.value))}
								className="slider h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-700"
							/>
						</div>

						{/* Emoji Scale */}
						<div className="space-y-3">
							<label className="block font-medium text-white">
								Content Size: <span className="text-yellow-400">{scale.toFixed(1)}x</span>
							</label>
							<input
								type="range"
								min="0.5"
								max="2"
								step="0.1"
								value={scale}
								onChange={(e) => setScale(Number.parseFloat(e.target.value))}
								className="slider h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-700"
							/>
						</div>

						{/* Sphere Color */}
						<div className="space-y-3">
							<label className="block font-medium text-white">Sphere Theme</label>
							<div className="grid grid-cols-2 gap-2">
								{colors.map((color) => (
									<button
										key={color.name}
										onClick={() => setSphereColor(color.value)}
										className={`h-10 rounded-md border text-xs transition-all ${
											sphereColor === color.value
												? 'border-white text-white'
												: 'border-gray-500 text-gray-300 hover:border-gray-400'
										}`}
										style={{
											backgroundColor: sphereColor === color.value ? color.value : undefined,
											borderColor: color.value
										}}
									>
										{color.name}
									</button>
								))}
							</div>
						</div>

						{/* Rotation Toggle */}
						<div className="flex items-center justify-between rounded-lg bg-gray-700/50 p-3">
							<label className="font-medium text-white">Auto Rotate</label>
							<button
								onClick={() => setIsRotating(!isRotating)}
								className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
									isRotating ? 'bg-blue-600' : 'bg-gray-600'
								}`}
							>
								<span
									className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
										isRotating ? 'translate-x-6' : 'translate-x-1'
									}`}
								/>
							</button>
						</div>

						{/* Quick Actions */}
						<div className="space-y-3">
							<label className="block font-medium text-white">Quick Actions</label>
							<div className="grid grid-cols-1 gap-2">
								<button
									onClick={() => {
										setSelectedEmoji(emojis[Math.floor(Math.random() * emojis.length)]);
										setSphereColor(colors[Math.floor(Math.random() * colors.length)].value);
										setAnimationSpeed(Math.random() * 2 + 0.5);
										setImageTexture(null);
									}}
									className="h-10 rounded-md bg-purple-600 text-white transition-colors hover:bg-purple-700"
								>
									🎲 Randomize Everything
								</button>
								<button
									onClick={() => {
										setAnimationSpeed(2.5);
										setScale(1.5);
										setIsRotating(true);
										setSphereColor('#e94560');
									}}
									className="h-10 rounded-md bg-red-600 text-white transition-colors hover:bg-red-700"
								>
									🚀 Party Mode
								</button>
								<button
									onClick={() => {
										setSelectedEmoji(emojis[0]);
										setAnimationSpeed(1);
										setScale(1);
										setSphereColor('#1a1a2e');
										setIsRotating(true);
										setImageTexture(null);
									}}
									className="h-10 rounded-md border border-gray-500 text-white transition-colors hover:bg-gray-700"
								>
									🔄 Reset All
								</button>
							</div>
						</div>

						{/* Info */}
						<div className="space-y-1 border-t border-gray-600 pt-4 text-xs text-gray-400">
							<p className="flex items-center gap-2">
								<span>🖱️</span> Drag to orbit around sphere
							</p>
							<p className="flex items-center gap-2">
								<span>🔍</span> Scroll to zoom in/out
							</p>
							<p className="flex items-center gap-2">
								<span>✨</span> Emoji or image is rendered ON the sphere surface!
							</p>
						</div>
					</div>
				</div>
			</div>

			<style jsx>{`
				.slider::-webkit-slider-thumb {
					appearance: none;
					height: 20px;
					width: 20px;
					border-radius: 50%;
					background: #3b82f6;
					cursor: pointer;
				}
				.slider::-moz-range-thumb {
					height: 20px;
					width: 20px;
					border-radius: 50%;
					background: #3b82f6;
					cursor: pointer;
					border: none;
				}
			`}</style>
		</div>
	);
}
