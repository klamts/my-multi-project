
import { Point, Orientation, MoveResponse, Highlight, Landmark, LandmarkSegment } from '../types';
import { MAP_DATA_FOR_AI, LANDMARKS, LANDMARK_SEGMENTS } from '../constants';

const STREET_TOLERANCE = 5; // How close a point needs to be to a street line to be considered "on" it.
const AHEAD_TOLERANCE = 1; // Tolerance for checking if something is "ahead" vs right on top of the character.
const LANDMARK_PROXIMITY_TOLERANCE = 15;

// Define the symmetrical "across from" pairs
const ACROSS_FROM_PAIRS: { [key: string]: string } = {
    'Supermarket': 'Movie Theater',
    'Movie Theater': 'Supermarket',
    'Toy Store': 'Bakery',
    'Bakery': 'Toy Store',
    'Hospital': 'Drugstore',
    'Drugstore': 'Hospital',
};

// --- HELPER FUNCTIONS ---
export function getDistance(p1: Point, p2: Point): number {
    return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

function findLandmarkByName(name: string): Landmark | undefined {
    return LANDMARKS.find(l => l.name.toLowerCase() === name.trim().toLowerCase());
}

function findStreetByName(name: string): { name: string, axis: 'x' | 'y', value: number } | null {
    const normalizedName = name.trim().toLowerCase();
    for (const street of MAP_DATA_FOR_AI.streets.horizontal) {
        if (street.name.toLowerCase() === normalizedName) {
            return { name: street.name, axis: 'y', value: street.y };
        }
    }
    for (const street of MAP_DATA_FOR_AI.streets.vertical) {
        if (street.name.toLowerCase() === normalizedName) {
            return { name: street.name, axis: 'x', value: street.x };
        }
    }
    return null;
}

function findCurrentStreet(position: Point, orientation: Orientation): { name: string, axis: 'x' | 'y', value: number } | null {
    if (Math.abs(position.y - 55) < STREET_TOLERANCE && (orientation === 'E' || orientation === 'W')) {
        return position.x > 65 ? { name: 'Sunny Street', axis: 'y', value: 55 } : { name: 'Second Avenue', axis: 'y', value: 55 };
    }

    if (orientation === 'N' || orientation === 'S') {
        if (Math.abs(position.x - 65) < STREET_TOLERANCE) {
            return position.y < 30 ? { name: 'First Street', axis: 'x', value: 65 } : { name: 'Middle Street', axis: 'x', value: 65 };
        }
        for (const street of MAP_DATA_FOR_AI.streets.vertical) {
            if (Math.abs(street.x - 65) < STREET_TOLERANCE) continue;
            if (Math.abs(position.x - street.x) < STREET_TOLERANCE) return { name: street.name, axis: 'x', value: street.x };
        }
    } else {
        for (const street of MAP_DATA_FOR_AI.streets.horizontal) {
            if (Math.abs(position.y - street.y) < STREET_TOLERANCE) return { name: street.name, axis: 'y', value: street.y };
        }
    }
    return null;
}

function findStreetOfPoint(point: Point): { name: string, axis: 'x' | 'y', value: number } | null {
    if (Math.abs(point.x - 65) < STREET_TOLERANCE) {
        return point.y < 30 ? { name: 'First Street', axis: 'x', value: 65 } : { name: 'Middle Street', axis: 'x', value: 65 };
    }
    for (const street of MAP_DATA_FOR_AI.streets.vertical) {
        if (Math.abs(street.x - 65) < STREET_TOLERANCE) continue;
        if (Math.abs(point.x - street.x) < STREET_TOLERANCE) return { name: street.name, axis: 'x', value: street.x };
    }
    for (const street of MAP_DATA_FOR_AI.streets.horizontal) {
        if (Math.abs(point.y - street.y) < STREET_TOLERANCE) return { name: street.name, axis: 'y', value: street.y };
    }
    return null;
}

function getNewOrientation(current: Orientation, direction: 'left' | 'right' | 'around'): Orientation {
    const orientations: Orientation[] = ['N', 'E', 'S', 'W'];
    const currentIndex = orientations.indexOf(current);
    if (direction === 'left') return orientations[(currentIndex + 3) % 4];
    if (direction === 'right') return orientations[(currentIndex + 1) % 4];
    return orientations[(currentIndex + 2) % 4];
}

function isIntersectionAhead(intersectionPosition: Point, characterPosition: Point, orientation: Orientation): boolean {
    switch (orientation) {
        case 'N': return intersectionPosition.y < characterPosition.y - AHEAD_TOLERANCE;
        case 'E': return intersectionPosition.x > characterPosition.x + AHEAD_TOLERANCE;
        case 'S': return intersectionPosition.y > characterPosition.y + AHEAD_TOLERANCE;
        case 'W': return intersectionPosition.x < characterPosition.x - AHEAD_TOLERANCE;
    }
    return false;
}

function findLandmarksOnSameBlock(landmark1: Landmark): Landmark[] {
    const blockMates: Landmark[] = [];
    const segments = LANDMARK_SEGMENTS.filter(s => s.landmarkName === landmark1.name);
    if (!segments.length) return [];
    
    for (const seg of segments) {
        const sameStreetSegments = LANDMARK_SEGMENTS.filter(s => s.street === seg.street && s.between.join() === seg.between.join());
        for (const otherSeg of sameStreetSegments) {
            if(otherSeg.landmarkName === landmark1.name) continue;
            const otherLandmark = findLandmarkByName(otherSeg.landmarkName);
            if(otherLandmark && !blockMates.find(bm => bm.name === otherLandmark.name)) {
                blockMates.push(otherLandmark);
            }
        }
    }
    return blockMates;
}


// --- QUERY PARSERS ---
function parseDeclarativeLocationQuery(userInput: string): MoveResponse | null {
    let match;

    // "between A and B"
    match = userInput.match(/^it's between the (.*) and the (.*)$/);
    if (match) {
        const l1 = findLandmarkByName(match[1]);
        const l2 = findLandmarkByName(match[2]);
        if (l1 && l2) {
            const midX = (l1.position.x + l2.position.x) / 2;
            const midY = (l1.position.y + l2.position.y) / 2;
            let subject: Landmark | null = null;
            let minDistance = 15;
            for (const l of LANDMARKS) {
                if (l.name === l1.name || l.name === l2.name) continue;
                const dist = getDistance(l.position, {x: midX, y: midY});
                if (dist < minDistance) {
                    minDistance = dist;
                    subject = l;
                }
            }
            if (subject) {
                return {
                    moveSuccessful: false,
                    feedback: `Correct! The ${subject.name} is between the ${l1.name} and the ${l2.name}.`,
                    newPosition: {x:0,y:0}, newOrientation: 'N',
                    highlight: { type: 'landmark_area', data: [subject.name, l1.name, l2.name] },
                    subjectLandmarkName: subject.name,
                };
            }
        }
    }

    // "across from the A"
    match = userInput.match(/^it's across (?:from|form) the (.*)$/);
    if (match) {
        const landmarkNameInput = match[1].trim();
        const landmark = findLandmarkByName(landmarkNameInput);
        
        if (landmark && ACROSS_FROM_PAIRS[landmark.name]) {
            const acrossPairName = ACROSS_FROM_PAIRS[landmark.name];
            const acrossLandmark = findLandmarkByName(acrossPairName);
            if (acrossLandmark) {
                return {
                    moveSuccessful: false,
                    feedback: `Correct! The ${acrossLandmark.name} is across from the ${landmark.name}.`,
                    newPosition: {x:0,y:0}, newOrientation: 'N',
                    highlight: { type: 'landmark_area', data: [acrossLandmark.name, landmark.name] },
                    subjectLandmarkName: acrossLandmark.name,
                };
            }
        }
    }

    // "behind the A"
    match = userInput.match(/^it's behind the (.*)$/);
    if (match) {
        const landmark = findLandmarkByName(match[1]);
        if (landmark) {
            const blockMates = findLandmarksOnSameBlock(landmark).map(l => l.name);
            let closestBehind: Landmark | null = null;
            let minDistance = 30;
            for (const l of LANDMARKS) {
                if (l.name === landmark.name || blockMates.includes(l.name)) continue;
                const dist = getDistance(l.position, landmark.position);
                if (dist < minDistance) {
                    minDistance = dist;
                    closestBehind = l;
                }
            }
            if (closestBehind) {
                 return {
                    moveSuccessful: false,
                    feedback: `Correct! The ${closestBehind.name} is behind the ${landmark.name}.`,
                    newPosition: {x:0,y:0}, newOrientation: 'N',
                    highlight: { type: 'landmark_area', data: [closestBehind.name, landmark.name] },
                    subjectLandmarkName: closestBehind.name,
                };
            }
        }
    }
    
    // "next to the A"
    match = userInput.match(/^it's next to the (.*)$/);
     if (match) {
        const landmark = findLandmarkByName(match[1]);
        if(landmark) {
            const neighbors = findLandmarksOnSameBlock(landmark);
            let closestNeighbor: Landmark | null = null;
            let minDistance = 25;
            for(const n of neighbors) {
                const dist = getDistance(landmark.position, n.position);
                if (dist < minDistance) {
                    minDistance = dist;
                    closestNeighbor = n;
                }
            }
            if(closestNeighbor) {
                return {
                    moveSuccessful: false,
                    feedback: `Correct! The ${closestNeighbor.name} is next to the ${landmark.name}.`,
                    newPosition: {x:0,y:0}, newOrientation: 'N',
                    highlight: { type: 'landmark_area', data: [closestNeighbor.name, landmark.name] },
                    subjectLandmarkName: closestNeighbor.name,
                };
            }
        }
    }

    // "on the corner of S1 and S2"
    match = userInput.match(/^it's on the corner of (.*) and (.*)$/);
     if (match) {
        const s1 = match[1].trim();
        const s2 = match[2].trim();
        const i = MAP_DATA_FOR_AI.intersections.find(i => i.streets.map(s=>s.toLowerCase()).includes(s1) && i.streets.map(s=>s.toLowerCase()).includes(s2));
        if (i) {
            let closest: Landmark | null = null;
            let minDistance = LANDMARK_PROXIMITY_TOLERANCE;
            for (const l of LANDMARKS) {
                const dist = getDistance(l.position, i.position);
                if (dist < minDistance) {
                    minDistance = dist;
                    closest = l;
                }
            }
            if (closest) {
                return {
                    moveSuccessful: false,
                    feedback: `Correct! The ${closest.name} is on the corner of ${i.streets.join(' and ')}.`,
                    newPosition: {x:0,y:0}, newOrientation: 'N',
                    highlight: { type: 'landmark_area', data: [closest.name] },
                    subjectLandmarkName: closest.name
                };
            }
        }
    }
    return null;
}

// --- MOVEMENT PARSERS ---
function calculateBasicMove(position: Point, orientation: Orientation, direction: 'left' | 'right' | 'straight', targetStreetName?: string): MoveResponse {
    const currentStreet = findCurrentStreet(position, orientation);
    if (!currentStreet) {
        return { moveSuccessful: false, feedback: "I'm a bit lost, I don't seem to be on a road.", newPosition: position, newOrientation: orientation };
    }

    if (direction === 'straight') {
        const intersectionsAhead = MAP_DATA_FOR_AI.intersections.filter(i => i.streets.includes(currentStreet.name) && isIntersectionAhead(i.position, position, orientation));
        if (intersectionsAhead.length === 0) {
            return {
                moveSuccessful: true, feedback: "End of the road! Turning around.", newPosition: position,
                newOrientation: getNewOrientation(orientation, 'around'), pathPreview: [position],
            };
        }
        intersectionsAhead.sort((a, b) => getDistance(position, a.position) - getDistance(position, b.position));
        const targetIntersection = intersectionsAhead[0];
        const extension = 5;
        let finalPosition = { ...targetIntersection.position };
         switch(orientation) {
            case 'N': finalPosition.y -= extension; break;
            case 'S': finalPosition.y += extension; break;
            case 'E': finalPosition.x += extension; break;
            case 'W': finalPosition.x -= extension; break;
        }
        return {
            moveSuccessful: true, feedback: "Going straight!", newPosition: finalPosition,
            newOrientation: orientation, pathPreview: [position, targetIntersection.position, finalPosition]
        };

    } else { // Turn
        if (!targetStreetName) return { moveSuccessful: false, feedback: "You need to tell me which street to turn on.", newPosition: position, newOrientation: orientation };
        const properTargetStreetName = findStreetByName(targetStreetName)?.name;
        if (!properTargetStreetName) return { moveSuccessful: false, feedback: `I don't know a street named ${targetStreetName}.`, newPosition: position, newOrientation: orientation };

        const i = MAP_DATA_FOR_AI.intersections.find(i => i.streets.includes(currentStreet.name) && i.streets.includes(properTargetStreetName));
        if (!i) return { moveSuccessful: false, feedback: `You can't get to ${properTargetStreetName} from here.`, newPosition: position, newOrientation: orientation };
        if (!isIntersectionAhead(i.position, position, orientation)) return { moveSuccessful: false, feedback: `The intersection with ${properTargetStreetName} is behind you.`, newPosition: position, newOrientation: orientation };
        
        const newOrientation = getNewOrientation(orientation, direction);
        const extension = 10;
        let finalPosition: Point;
        switch (newOrientation) {
            case 'N': finalPosition = { x: i.position.x, y: i.position.y - extension }; break;
            case 'E': finalPosition = { x: i.position.x + extension, y: i.position.y }; break;
            case 'S': finalPosition = { x: i.position.x, y: i.position.y + extension }; break;
            default: finalPosition = { x: i.position.x - extension, y: i.position.y }; break;
        }
        if (findStreetOfPoint(finalPosition)?.name !== properTargetStreetName) return { moveSuccessful: false, feedback: `A ${direction} turn here doesn't lead onto ${properTargetStreetName}.`, newPosition: position, newOrientation: orientation };
    
        return {
            moveSuccessful: true, feedback: `Okay, turning ${direction} onto ${properTargetStreetName}!`,
            newPosition: finalPosition, newOrientation, pathPreview: [position, i.position, finalPosition],
        };
    }
}


// --- MAIN EXPORTED FUNCTION ---
export function calculateClientMove(currentPosition: Point, currentOrientation: Orientation, userInput: string): MoveResponse | null {
    if (!userInput) return null;

    const declarativeResponse = parseDeclarativeLocationQuery(userInput);
    if (declarativeResponse) {
        return { ...declarativeResponse, newPosition: currentPosition, newOrientation: currentOrientation };
    }

    if (userInput.startsWith('go straight')) {
        return calculateBasicMove(currentPosition, currentOrientation, 'straight');
    }
    const turnMatch = userInput.match(/^turn (left|right) (?:on|at) (.*)$/);
    if (turnMatch) {
        return calculateBasicMove(currentPosition, currentOrientation, turnMatch[1] as 'left' | 'right', turnMatch[2]?.trim());
    }
    
    if (userInput.startsWith('go to') || userInput.startsWith('turn')) {
         return {
            moveSuccessful: false,
            feedback: "Please use commands like 'go straight' or 'turn left on...'.",
            newPosition: currentPosition,
            newOrientation: currentOrientation,
        };
    }

    return null; // Fallback to AI
}

// --- DEV MODE PATHFINDER & DIRECTION GENERATOR ---
function findClosestIntersection(point: Point): { streets: string[], position: Point } | null {
    let closest: { streets: string[], position: Point } | null = null;
    let minDistance = Infinity;
    for(const intersection of MAP_DATA_FOR_AI.intersections) {
        const distance = getDistance(point, intersection.position);
        if (distance < minDistance) {
            minDistance = distance;
            closest = intersection;
        }
    }
    return closest;
}

function getSegmentOrientation(p1: Point, p2: Point): Orientation {
    const deltaX = p2.x - p1.x;
    const deltaY = p2.y - p1.y;
    if (Math.abs(deltaX) > Math.abs(deltaY)) return deltaX > 0 ? 'E' : 'W';
    return deltaY > 0 ? 'S' : 'N';
}

function generateDirections(path: Point[], initialOrientation: Orientation, targetLandmark: Landmark): string[] {
    if (path.length < 2) return [];

    const directions: string[] = [];
    let currentOrientation = initialOrientation;
    
    for (let i = 0; i < path.length - 1; i++) {
        const p1 = path[i];
        const p2 = path[i+1];
        const nextSegmentOrientation = getSegmentOrientation(p1, p2);

        if (currentOrientation !== nextSegmentOrientation) {
             const orientations: Orientation[] = ['N', 'E', 'S', 'W'];
             const currentIndex = orientations.indexOf(currentOrientation);
             const nextIndex = orientations.indexOf(nextSegmentOrientation);
             let turnDirection: 'left' | 'right' | 'around' | null = null;
            
             if ((currentIndex + 1) % 4 === nextIndex) turnDirection = 'right';
             else if ((currentIndex + 3) % 4 === nextIndex) turnDirection = 'left';
             else turnDirection = 'around';

             const streetOfNextSegment = findStreetOfPoint(p2);
             if (turnDirection === 'around') directions.push('turn around');
             else if (streetOfNextSegment) directions.push(`turn ${turnDirection} on ${streetOfNextSegment.name}`);
             else directions.push(`turn ${turnDirection}`);
             currentOrientation = nextSegmentOrientation;
        }

        if (i < path.length - 2) {
            const p3 = path[i+2];
            if (nextSegmentOrientation === getSegmentOrientation(p2, p3)) {
                 if(getDistance(p1, p2) > 1) directions.push("go straight");
            }
        }
    }

    return directions;
}

function findPath(startPosition: Point, targetLandmark: Landmark): Point[] | null {
    const startNode = findClosestIntersection(startPosition);
    const endNode = findClosestIntersection(targetLandmark.position);

    if (!startNode || !endNode) return null;

    const queue: { intersection: { streets: string[], position: Point }, path: Point[] }[] = [{ intersection: startNode, path: [startNode.position] }];
    const visited = new Set<string>([`${startNode.position.x},${startNode.position.y}`]);
    
    while (queue.length > 0) {
        const { intersection: current, path } = queue.shift()!;

        if (`${current.position.x},${current.position.y}` === `${endNode.position.x},${endNode.position.y}`) {
            const finalPath: Point[] = [];
            if(getDistance(startPosition, path[0]) > 1) finalPath.push(startPosition);
            finalPath.push(...path);
            
            const targetStreet = findStreetOfPoint(targetLandmark.position);
            if (targetStreet) {
                const finalRoadPosition = targetStreet.axis === 'x' ? { x: targetStreet.value, y: targetLandmark.position.y } : { x: targetLandmark.position.x, y: targetStreet.value };
                if (getDistance(finalPath[finalPath.length - 1], finalRoadPosition) > 1) finalPath.push(finalRoadPosition);
            } else {
                finalPath.push(targetLandmark.position);
            }
            return finalPath;
        }
        
        for (const streetName of current.streets) {
            const neighbors = MAP_DATA_FOR_AI.intersections.filter(i => {
                const iId = `${i.position.x},${i.position.y}`;
                return iId !== `${current.position.x},${current.position.y}` && i.streets.includes(streetName) && !visited.has(iId);
            });

            for (const next of neighbors) {
                visited.add(`${next.position.x},${next.position.y}`);
                queue.push({ intersection: next, path: [...path, next.position] });
            }
        }
    }
    return null;
}

export function findPathAndDirectionsToLandmark(startPosition: Point, startOrientation: Orientation, targetLandmark: Landmark): { path: Point[] | null, directions: string[] } {
    const path = findPath(startPosition, targetLandmark);
    if (!path) return { path: null, directions: ["Could not find a path."] };
    
    const directions = generateDirections(path, startOrientation, targetLandmark);
    const finalInstructions = parseDeclarativeLocationQuery(`it's next to the ${findLandmarkByName(targetLandmark.name)?.name}`)?.feedback ||
                             parseDeclarativeLocationQuery(`it's on the corner of ${findClosestIntersection(targetLandmark.position)?.streets.join(' and ')}`)?.feedback ||
                             `You have arrived at the ${targetLandmark.name}.`;

    directions.push(finalInstructions);

    return { path, directions };
}