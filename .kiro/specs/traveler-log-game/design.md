# Traveler Log Game Design Document

## Overview

The Traveler Log Game is a web-based travel simulation that combines location exploration, preference learning, and journaling mechanics. Players create personalized travelers and explore a detailed map starting from Chengdu, China. The core innovation is a progressive unlock system that analyzes player mood logs to recommend new destinations, creating a personalized travel experience that adapts to individual preferences.

The game features a real-time day-night cycle with 10-minute travel sessions, authentic location imagery, and a comprehensive journaling system that drives both progression and personalization.

## Architecture

### System Architecture

```mermaid
graph TB
    UI[User Interface Layer]
    GM[Game Manager]
    PS[Profile System]
    MS[Map System] 
    TM[Time Management]
    JS[Journey System]
    PU[Progressive Unlock]
    SS[Summary System]
    DS[Data Storage]
    
    UI --> GM
    GM --> PS
    GM --> MS
    GM --> TM
    GM --> JS
    GM --> PU
    GM --> SS
    
    PS --> DS
    MS --> DS
    JS --> DS
    PU --> DS
    SS --> DS
    
    PU --> MS
    JS --> PU
    TM --> JS
```

### Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Graphics**: Canvas API for map rendering, CSS animations for transitions
- **Storage**: LocalStorage for game state persistence
- **Image Assets**: Static image files for locations and avatars
- **Text Analysis**: Simple keyword matching for mood log analysis

## Components and Interfaces

### Profile System
```javascript
interface TravelerProfile {
  id: string;
  name: string;
  avatarId: number; // 1-6 for avatar selection
  createdAt: Date;
  preferences: PreferenceProfile;
}

interface PreferenceProfile {
  cultural: number;    // 0-1 preference score
  scenic: number;      // 0-1 preference score  
  culinary: number;    // 0-1 preference score
  totalMoodLogs: number;
}
```

### Map System
```javascript
interface Location {
  id: string;
  name: string;
  type: 'attraction' | 'restaurant';
  category: 'cultural' | 'scenic' | 'culinary';
  coordinates: { x: number, y: number };
  isUnlocked: boolean;
  images: string[];
  description: string;
  city: string;
  province: string;
}

interface GameMap {
  locations: Location[];
  currentPosition: { x: number, y: number };
  unlockedLocationIds: string[];
}
```

### Journey System
```javascript
interface CheckIn {
  id: string;
  locationId: string;
  timestamp: Date;
  savedImages: string[];
  moodLog: string;
  day: number;
}

interface TravelSession {
  day: number;
  startTime: Date;
  endTime: Date;
  checkIns: CheckIn[];
  isActive: boolean;
}
```

### Progressive Unlock System
```javascript
interface UnlockRecommendation {
  locationId: string;
  confidence: number;
  reasoning: string;
  triggeredByMoodLog: string;
}

interface PreferenceAnalysis {
  culturalKeywords: string[];
  scenicKeywords: string[];
  culinaryKeywords: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
}
```

## Data Models

### Core Game State
```javascript
interface GameState {
  profile: TravelerProfile;
  map: GameMap;
  currentSession: TravelSession;
  travelHistory: TravelSession[];
  gameSettings: {
    sessionDuration: number; // milliseconds (600000 for 10 minutes)
    startingLocation: string; // "tianfu-square"
    initialUnlockCount: number; // 3 for Chengdu
  };
}
```

### Location Database Structure
The game will include a curated database of locations starting with Chengdu and expanding to nearby regions:

**Chengdu Starting Locations:**
- Tianfu Square (starting point)
- Jinli Ancient Street (cultural)
- Wuhou Shrine (cultural) 
- Chunxi Road (culinary/shopping)
- People's Park (scenic)
- Sichuan Opera Theater (cultural)
- Hot Pot restaurants (culinary)

**Expansion Regions:**
- Leshan (Giant Buddha - cultural/scenic)
- Emei Mountain (scenic/cultural)
- Jiuzhaigou (scenic)
- Dujiangyan (cultural/scenic)

### Mood Log Analysis Keywords
```javascript
const PREFERENCE_KEYWORDS = {
  cultural: ['history', 'temple', 'museum', 'traditional', 'ancient', 'heritage', 'art', 'culture'],
  scenic: ['beautiful', 'view', 'mountain', 'nature', 'peaceful', 'stunning', 'landscape', 'scenic'],
  culinary: ['delicious', 'food', 'taste', 'spicy', 'flavor', 'restaurant', 'local cuisine', 'hungry']
};
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After reviewing all properties identified in the prework, several can be consolidated to eliminate redundancy:

- Properties 2.3 and 2.4 (unlocked/locked location display) can be combined into a single comprehensive visual state property
- Properties 2.2, 2.6, and 2.7 (map display behaviors) overlap and can be unified into one map consistency property  
- Properties 3.2, 3.4, and 3.5 (visual state transitions) can be combined into a single day-night cycle property
- Properties 5.1 and 5.5 (one-to-one mood log to unlock ratio) are redundant - 5.5 subsumes 5.1
- Properties 6.1, 6.2, and 6.3 (summary generation) can be consolidated into one comprehensive summary property

Property 1: Avatar selection workflow
*For any* avatar selection (1-6), the system should confirm selection and proceed to name entry
**Validates: Requirements 1.2**

Property 2: Profile validation prevents incomplete submission  
*For any* combination of missing avatar or name data, the system should prevent progression and display validation messages
**Validates: Requirements 1.5**

Property 3: Profile creation and persistence
*For any* valid traveler profile data, creation should trigger both data persistence and main game interface transition
**Validates: Requirements 1.4**

Property 4: Profile modification availability
*For any* existing traveler profile, the system should allow avatar and name changes through settings
**Validates: Requirements 1.6**

Property 5: Map location visual consistency
*For any* location on the map, unlocked locations should show clear names/details while locked locations should be obscured with clouds and fog
**Validates: Requirements 2.3, 2.4**

Property 6: Map state consistency  
*For any* map viewing session, the system should display current position, available destinations, and proper unlock status for all locations
**Validates: Requirements 2.2, 2.5, 2.6, 2.7**

Property 7: Session timer accuracy
*For any* travel session, the system should start a 10-minute timer and trigger nighttime transition when expired
**Validates: Requirements 3.1, 3.3**

Property 8: Day-night cycle visual consistency
*For any* time state transition, the system should display appropriate lighting (daytime during active sessions, nighttime during rest, morning for new days)
**Validates: Requirements 3.2, 3.4, 3.5**

Property 9: Check-in functionality completeness
*For any* location check-in, the system should display authentic images, enable image saving, and provide mood log input interface
**Validates: Requirements 4.3, 4.4, 4.5**

Property 10: Mood log to unlock ratio invariant
*For any* sequence of mood log entries, the system should maintain exactly one newly unlocked destination per mood log written
**Validates: Requirements 5.1, 5.5**

Property 11: Preference analysis consistency
*For any* mood log text content, the system should identify preferences and recommend matching destinations
**Validates: Requirements 5.2, 5.3**

Property 12: Recommendation refinement
*For any* series of multiple mood logs, the system should improve recommendation accuracy based on accumulated preference patterns
**Validates: Requirements 5.4**

Property 13: Daily summary completeness
*For any* completed travel day, the summary should include all visited locations, check-in records, saved photos, and mood logs organized by type and chronology
**Validates: Requirements 6.1, 6.2, 6.3, 6.4**

Property 14: Historical summary access
*For any* past travel day, the system should provide access to that day's summary through the journal interface
**Validates: Requirements 6.5**

## Error Handling

### Input Validation Errors
- **Empty Profile Fields**: Display specific validation messages for missing avatar or name
- **Invalid Characters**: Sanitize name input to prevent special characters that could break storage
- **Name Length Limits**: Enforce reasonable character limits (3-20 characters) for traveler names

### Session Management Errors  
- **Timer Interruption**: Handle browser tab switching or system sleep during travel sessions
- **Session Recovery**: Restore active session state if browser is refreshed during gameplay
- **Multiple Session Prevention**: Prevent multiple concurrent travel sessions

### Data Persistence Errors
- **Storage Quota Exceeded**: Implement data cleanup for old travel sessions when storage is full
- **Corrupted Save Data**: Provide fallback to create new profile if existing data is invalid
- **Image Loading Failures**: Display placeholder images when location photos fail to load

### Progressive Unlock Errors
- **No Available Destinations**: Handle edge case when all nearby locations are already unlocked
- **Analysis Failure**: Provide default cultural recommendation if mood log analysis fails
- **Preference Tie**: Use randomization when multiple preference categories have equal scores

## Testing Strategy

### Unit Testing Approach
The game will use **Jest** as the testing framework for unit tests. Unit tests will focus on:

- **Profile System**: Test avatar selection, name validation, and profile creation with specific examples
- **Map System**: Test location unlock/lock state changes and visual representation updates  
- **Time Management**: Test timer initialization, expiration handling, and state transitions
- **Preference Analysis**: Test keyword matching and sentiment analysis with known text samples
- **Data Persistence**: Test save/load operations with mock localStorage

### Property-Based Testing Approach  
The game will use **fast-check** for property-based testing in JavaScript. Each property-based test will run a minimum of 100 iterations to ensure thorough coverage. Property tests will verify:

- **Universal Behaviors**: Test that core game mechanics work consistently across all valid inputs
- **Invariant Preservation**: Verify that game state constraints are maintained through all operations
- **Input Validation**: Test system behavior with randomly generated valid and invalid inputs
- **State Transitions**: Verify that all game state changes preserve system integrity

Each property-based test must be tagged with a comment explicitly referencing the correctness property from this design document using the format: **Feature: traveler-log-game, Property {number}: {property_text}**

### Integration Testing
- **End-to-End Workflows**: Test complete user journeys from profile creation through multiple travel sessions
- **Cross-System Interactions**: Verify that mood log analysis correctly triggers map updates and unlocks
- **Session Persistence**: Test that game state is properly maintained across browser sessions

### Performance Testing
- **Map Rendering**: Ensure smooth performance when displaying large numbers of locations
- **Image Loading**: Test graceful handling of slow or failed image loads
- **Storage Operations**: Verify efficient data persistence without blocking the UI

The dual testing approach ensures comprehensive coverage: unit tests catch specific bugs and edge cases, while property tests verify that the game's core mechanics work correctly across all possible inputs and game states.