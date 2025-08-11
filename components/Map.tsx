import React from 'react';
import { Landmark, Point, Orientation, Highlight, GameState } from '../types';
import { LANDMARKS, MAP_WIDTH, MAP_HEIGHT, STREETS, MAP_DATA_FOR_AI, TREES } from '../constants';

interface MapProps {
    characterPosition: Point;
    characterOrientation: Orientation;
    pathHistory: Point[];
    pathPreview: Point[] | null;
    isMoving: boolean;
    highlightedArea: Highlight[] | null;
    characterTransitionDuration: number;
    showIntersectionLabels: boolean;
    isDevMode: boolean;
    handleDevModeNavigate: (landmark: Landmark) => void;
    currentTaskName: string;
    gameState: GameState;
}

const landmarkIcons: { [key: string]: string } = {
    'Start': '📍', 'Stadium': '🏟️', 'Mall': '🛍️', 'Museum': '🏛️', 'Police Station': '🚓',
    'School': '🏫', 'Book Store': '📚', 'Zoo': '🦒', 'Hospital': '🏥', 'Restaurant': '🍽️',
    'Swimming Pool': '🏊', 'Park': '🌳', 'Supermarket': '🛒', 'Toy Store': '🧸', 'Movie Theater': '🎬', 'Drugstore': '💊', 'Bakery': '🥐',
    'Train Station': '🚆', 'Post Office': '🏤'
};

const landmarkColors: { [key:string]: string } = {
    'Start': 'bg-green-500', 'Stadium': 'bg-gray-400', 'Mall': 'bg-yellow-500', 'Museum': 'bg-stone-500',
    'Police Station': 'bg-blue-800', 'School': 'bg-yellow-400', 'Book Store': 'bg-blue-400',
    'Zoo': 'bg-green-600', 'Hospital': 'bg-red-500', 'Restaurant': 'bg-orange-500', 'Swimming Pool': 'bg-cyan-400',
    'Park': 'bg-lime-500', 'Supermarket': 'bg-blue-500', 'Toy Store': 'bg-pink-400', 'Movie Theater': 'bg-purple-600', 'Drugstore': 'bg-rose-500', 'Bakery': 'bg-amber-600',
    'Train Station': 'bg-slate-700', 'Post Office': 'bg-sky-600'
};

const Character: React.FC<{ position: Point, orientation: Orientation, transitionDuration: number }> = ({ position, orientation, transitionDuration }) => {
    const rotationDegrees: Record<Orientation, number> = {
        'E': 0,
        'S': 90,
        'W': 180,
        'N': -90,
    };
    const rotation = rotationDegrees[orientation];

    return (
        <div
            className="absolute z-20"
            style={{
                left: `calc(${position.x}% - 12px)`,
                top: `calc(${position.y}% - 12px)`,
                width: '24px',
                height: '24px',
                transition: `left ${transitionDuration}ms linear, top ${transitionDuration}ms linear`,
                transform: `rotate(${rotation}deg)`
            }}
        >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21.8868 12.0001L2.11324 22.1133L2.11324 1.88685L21.8868 12.0001Z" fill="#ef4444" stroke="#FFFFFF" strokeWidth="2"/>
            </svg>
        </div>
    );
};

const IntersectionHighlight: React.FC<{ streets: string[] }> = ({ streets }) => {
    const intersection = MAP_DATA_FOR_AI.intersections.find(i => 
        streets.every(s => i.streets.includes(s)) && streets.length === i.streets.length
    );

    if (!intersection) return null;

    return (
        <div
            className="absolute bg-yellow-400 rounded-full z-0 animate-ping"
            style={{
                left: `${intersection.position.x}%`,
                top: `${intersection.position.y}%`,
                width: '60px',
                height: '60px',
                transform: 'translate(-50%, -50%)'
            }}
        ></div>
    );
};

const LandmarkAreaHighlight: React.FC<{ landmarkName: string }> = ({ landmarkName }) => {
    const landmark = LANDMARKS.find(l => l.name === landmarkName);
    if (!landmark) return null;

    return (
        <div
            className="absolute bg-yellow-400/50 border-4 border-dashed border-yellow-500 rounded-full z-0 animate-pulse"
             style={{
                left: `${landmark.position.x}%`,
                top: `${landmark.position.y}%`,
                width: '120px',
                height: '120px',
                transform: 'translate(-50%, -50%)',
                animationDuration: '2s'
            }}
        ></div>
    )
};

const PathLine: React.FC<{ path: Point[], color?: string, width?: number, dashArray?: string }> = ({ path, color = 'rgba(239, 68, 68, 0.7)', width = 5, dashArray = "10 5" }) => {
    if (path.length < 2) return null;

    const points = path.map(p => `${(p.x / 100) * MAP_WIDTH},${(p.y / 100) * MAP_HEIGHT}`).join(' ');

    return (
        <svg className="absolute top-0 left-0 w-full h-full z-10 pointer-events-none" style={{ width: MAP_WIDTH, height: MAP_HEIGHT }}>
            <polyline
                points={points}
                fill="none"
                stroke={color}
                strokeWidth={width}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
};

const PreviewPathLine: React.FC<{ path: Point[] }> = ({ path }) => {
    if (path.length < 2) return null;
    return (
        <PathLine 
            path={path} 
            color="rgba(250, 204, 21, 1)" 
            width={7}
            dashArray="15 10"
        />
    )
}


const StreetName: React.FC<{ name: string, position: {top?: string, left?: string }, rotation?: number }> = ({ name, position, rotation = 0 }) => (
    <div
        className="absolute text-white font-bold tracking-wider text-sm pointer-events-none"
        style={{
            ...position,
            transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
        }}
    >
        {name}
    </div>
);

const IntersectionLabel: React.FC<{ number: number, streets: string[], position: Point }> = ({ number, streets, position }) => (
    <div
        className="absolute z-30 flex flex-col items-center justify-center group cursor-pointer"
        style={{
            left: `${position.x}%`,
            top: `${position.y}%`,
            transform: 'translate(-50%, -50%)',
        }}
    >
        <div className="bg-black bg-opacity-60 text-white w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs border-2 border-white">
            {number}
        </div>
        <div className="absolute bottom-full mb-2 hidden group-hover:block px-2 py-1 bg-gray-800 text-white text-xs rounded-md whitespace-nowrap shadow-lg transition-opacity duration-300">
            {`J${number}: ${streets.join(' & ')}`}
        </div>
    </div>
);

const Tree: React.FC<{ position: Point }> = ({ position }) => (
    <div
        className="absolute z-0"
        style={{
            left: `calc(${position.x}% - 15px)`,
            top: `calc(${position.y}% - 25px)`,
            width: '30px',
            height: '30px',
            pointerEvents: 'none'
        }}
    >
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <rect x="45" y="70" width="10" height="30" fill="#7C4700" />
            <circle cx="50" cy="45" r="30" fill="#2E8540" />
            <circle cx="35" cy="55" r="25" fill="#32CD32" />
            <circle cx="65" cy="55" r="25" fill="#3CB371" />
        </svg>
    </div>
);


const Map: React.FC<MapProps> = ({ characterPosition, characterOrientation, pathHistory, pathPreview, isMoving, highlightedArea, characterTransitionDuration, showIntersectionLabels, isDevMode, handleDevModeNavigate, currentTaskName, gameState }) => {
    return (
        <div className="relative bg-[#a3d29c] rounded-2xl shadow-2xl border-8 border-gray-100 overflow-hidden" style={{ width: MAP_WIDTH, height: MAP_HEIGHT }}>
            {/* Roads */}
            <div className="absolute h-4 bg-gray-600" style={{ left: '65%', width: '30%', top: `${STREETS.MAIN_STREET.y}%`, transform: 'translateY(-8px)' }}></div>
            <div className="absolute w-full h-4 bg-gray-600" style={{ top: `${STREETS.SPRING_STREET.y}%`, transform: 'translateY(-8px)' }}></div>
            <div className="absolute w-full h-4 bg-gray-600" style={{ top: `${STREETS.SECOND_AVENUE.y}%`, transform: 'translateY(-8px)' }}></div>
            <div className="absolute w-full h-4 bg-gray-600" style={{ top: `${STREETS.GREEN_STREET.y}%`, transform: 'translateY(-8px)' }}></div>
            <div className="absolute w-full h-4 bg-gray-600" style={{ top: `${STREETS.BLACK_STREET.y}%`, transform: 'translateY(-8px)' }}></div>
            
            <div className="absolute h-full w-4 bg-gray-600" style={{ left: `${STREETS.SUMMER_STREET.x}%`, transform: 'translateX(-8px)' }}></div>
            <div className="absolute h-full w-4 bg-gray-600" style={{ left: `${STREETS.MIDDLE_STREET.x}%`, transform: 'translateX(-8px)' }}></div>
            <div className="absolute h-full w-4 bg-gray-600" style={{ left: `${STREETS.HIGH_STREET.x}%`, transform: 'translateX(-8px)' }}></div>

            {/* Decorative Trees */}
            {TREES.map((tree, index) => (
                <Tree key={`tree-${index}`} position={tree} />
            ))}
            
            {/* Street Names */}
            <StreetName name="MAIN STREET" position={{ top: `${STREETS.MAIN_STREET.y}%`, left: '80%' }} />
            <StreetName name="SPRING STREET" position={{ top: `${STREETS.SPRING_STREET.y}%`, left: '45%' }} />
            <StreetName name="SECOND AVENUE" position={{ top: `${STREETS.SECOND_AVENUE.y}%`, left: '45%' }} />
            <StreetName name="SUNNY STREET" position={{ top: `${STREETS.SUNNY_STREET.y}%`, left: '80%' }} />
            <StreetName name="GREEN STREET" position={{ top: `${STREETS.GREEN_STREET.y}%`, left: '15%' }} />
            <StreetName name="BLACK STREET" position={{ top: `${STREETS.BLACK_STREET.y}%`, left: '50%' }} />

            <StreetName name="SUMMER STREET" position={{ top: '50%', left: `${STREETS.SUMMER_STREET.x}%` }} rotation={-90} />
            <StreetName name="FIRST STREET" position={{ top: '22%', left: `${STREETS.MIDDLE_STREET.x}%` }} rotation={-90} />
            <StreetName name="MIDDLE STREET" position={{ top: '60%', left: `${STREETS.MIDDLE_STREET.x}%` }} rotation={-90} />
            <StreetName name="HIGH STREET" position={{ top: '40%', left: `${STREETS.HIGH_STREET.x}%` }} rotation={-90} />
            
            {/* Landmarks */}
            {LANDMARKS.map(landmark => {
                const isCurrentTask = landmark.name === currentTaskName && gameState !== GameState.AllTasksDone;
                return (
                    <div 
                        key={landmark.name} 
                        className={`absolute p-1 rounded-md text-white text-xs font-bold shadow-md flex flex-col items-center justify-center text-center transition-all duration-200 ${landmarkColors[landmark.name] || 'bg-gray-500'} ${isDevMode ? 'cursor-pointer hover:ring-4 hover:ring-purple-500 hover:z-30' : ''} ${isCurrentTask ? 'animate-pulse ring-4 ring-yellow-400 ring-offset-4 ring-offset-[#a3d29c] z-10' : ''}`}
                        style={{
                            left: `calc(${landmark.position.x}% - 35px)`,
                            top: `calc(${landmark.position.y}% - 25px)`,
                            width: '70px',
                            height: '50px',
                        }}
                        onClick={() => isDevMode && handleDevModeNavigate(landmark)}
                    >
                        <span className="text-2xl">{landmarkIcons[landmark.name] || '🏢'}</span>
                        <span>{landmark.name}</span>
                    </div>
                )
            })}

            {/* Highlights */}
            {highlightedArea?.map((highlight, index) => {
                if (highlight.type === 'intersection') {
                    return <IntersectionHighlight key={`highlight-intersection-${index}`} streets={highlight.data} />;
                }
                if (highlight.type === 'landmark_area') {
                    return highlight.data.map((landmarkName) => (
                        <LandmarkAreaHighlight key={`highlight-landmark-${landmarkName}`} landmarkName={landmarkName} />
                    ));
                }
                return null;
            })}
            
            {showIntersectionLabels && MAP_DATA_FOR_AI.intersections.map((intersection, index) => (
                <IntersectionLabel
                    key={`label-${index}`}
                    number={index + 1}
                    streets={intersection.streets}
                    position={intersection.position}
                />
            ))}

            <PathLine path={pathHistory} color="rgba(255, 255, 0, 0.7)" />
            {pathPreview && <PreviewPathLine path={pathPreview} />}
            <Character position={characterPosition} orientation={characterOrientation} transitionDuration={characterTransitionDuration} />
        </div>
    );
};

export default Map;