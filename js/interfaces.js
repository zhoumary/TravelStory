/**
 * Core TypeScript-style interfaces for the Traveler Log Game
 * These interfaces define the data structures used throughout the application
 */

// Traveler Profile System
/**
 * @typedef {Object} TravelerProfile
 * @property {string} id - Unique identifier for the traveler
 * @property {string} name - Traveler's chosen name
 * @property {number} avatarId - Avatar selection (1-6)
 * @property {Date} createdAt - Profile creation timestamp
 * @property {PreferenceProfile} preferences - Learned preferences from mood logs
 */

/**
 * @typedef {Object} PreferenceProfile
 * @property {number} cultural - Cultural preference score (0-1)
 * @property {number} scenic - Scenic preference score (0-1)
 * @property {number} culinary - Culinary preference score (0-1)
 * @property {number} totalMoodLogs - Total number of mood logs written
 */

// Map and Location System
/**
 * @typedef {Object} Location
 * @property {string} id - Unique location identifier
 * @property {string} name - Display name of the location
 * @property {'attraction'|'restaurant'} type - Type of location
 * @property {'cultural'|'scenic'|'culinary'} category - Category for preference matching
 * @property {{x: number, y: number}} coordinates - Map coordinates
 * @property {boolean} isUnlocked - Whether location is accessible
 * @property {string[]} images - Array of image URLs for the location
 * @property {string} description - Location description
 * @property {string} city - City where location is situated
 * @property {string} province - Province where location is situated
 */

/**
 * @typedef {Object} GameMap
 * @property {Location[]} locations - All locations in the game
 * @property {{x: number, y: number}} currentPosition - Traveler's current position
 * @property {string[]} unlockedLocationIds - IDs of unlocked locations
 */

// Journey and Check-in System
/**
 * @typedef {Object} CheckIn
 * @property {string} id - Unique check-in identifier
 * @property {string} locationId - ID of the location checked into
 * @property {Date} timestamp - When the check-in occurred
 * @property {string[]} savedImages - Images saved during check-in
 * @property {string} moodLog - Traveler's mood log text
 * @property {number} day - Game day when check-in occurred
 */

/**
 * @typedef {Object} TravelSession
 * @property {number} day - Current game day number
 * @property {Date} startTime - Session start timestamp
 * @property {Date|null} endTime - Session end timestamp (null if active)
 * @property {CheckIn[]} checkIns - Check-ins completed during this session
 * @property {boolean} isActive - Whether session is currently active
 */

// Progressive Unlock System
/**
 * @typedef {Object} UnlockRecommendation
 * @property {string} locationId - ID of recommended location
 * @property {number} confidence - Confidence score (0-1)
 * @property {string} reasoning - Explanation for recommendation
 * @property {string} triggeredByMoodLog - Mood log that triggered this unlock
 */

/**
 * @typedef {Object} PreferenceAnalysis
 * @property {string[]} culturalKeywords - Cultural keywords found in text
 * @property {string[]} scenicKeywords - Scenic keywords found in text
 * @property {string[]} culinaryKeywords - Culinary keywords found in text
 * @property {'positive'|'neutral'|'negative'} sentiment - Overall sentiment
 */

// Core Game State
/**
 * @typedef {Object} GameState
 * @property {TravelerProfile} profile - Current traveler profile
 * @property {GameMap} map - Current map state
 * @property {TravelSession} currentSession - Active travel session
 * @property {TravelSession[]} travelHistory - Historical travel sessions
 * @property {GameSettings} gameSettings - Game configuration
 */

/**
 * @typedef {Object} GameSettings
 * @property {number} sessionDuration - Session duration in milliseconds (600000 for 10 minutes)
 * @property {string} startingLocation - Starting location ID ("tianfu-square")
 * @property {number} initialUnlockCount - Number of free unlocks in Chengdu (3)
 */

// Preference Analysis Keywords
const PREFERENCE_KEYWORDS = {
    cultural: ['history', 'temple', 'museum', 'traditional', 'ancient', 'heritage', 'art', 'culture', 'historic', 'shrine', 'palace', 'monument'],
    scenic: ['beautiful', 'view', 'mountain', 'nature', 'peaceful', 'stunning', 'landscape', 'scenic', 'breathtaking', 'gorgeous', 'picturesque', 'serene'],
    culinary: ['delicious', 'food', 'taste', 'spicy', 'flavor', 'restaurant', 'local cuisine', 'hungry', 'tasty', 'meal', 'dish', 'cooking', 'eat']
};

// Avatar configuration
const AVATAR_CONFIG = {
    count: 6,
    basePath: 'assets/avatars/',
    fileExtension: '.png'
};

// Default game settings
const DEFAULT_GAME_SETTINGS = {
    sessionDuration: 600000, // 10 minutes in milliseconds
    startingLocation: 'tianfu-square',
    initialUnlockCount: 3
};

// Validation functions
/**
 * Validates a traveler profile object
 * @param {TravelerProfile} profile - Profile to validate
 * @returns {boolean} True if valid
 */
function isValidTravelerProfile(profile) {
    return profile &&
           typeof profile.id === 'string' &&
           typeof profile.name === 'string' &&
           profile.name.trim().length > 0 &&
           typeof profile.avatarId === 'number' &&
           profile.avatarId >= 1 && profile.avatarId <= 6 &&
           profile.createdAt instanceof Date &&
           isValidPreferenceProfile(profile.preferences);
}

/**
 * Validates a preference profile object
 * @param {PreferenceProfile} preferences - Preferences to validate
 * @returns {boolean} True if valid
 */
function isValidPreferenceProfile(preferences) {
    return preferences &&
           typeof preferences.cultural === 'number' &&
           typeof preferences.scenic === 'number' &&
           typeof preferences.culinary === 'number' &&
           typeof preferences.totalMoodLogs === 'number' &&
           preferences.cultural >= 0 && preferences.cultural <= 1 &&
           preferences.scenic >= 0 && preferences.scenic <= 1 &&
           preferences.culinary >= 0 && preferences.culinary <= 1 &&
           preferences.totalMoodLogs >= 0;
}

/**
 * Validates a location object
 * @param {Location} location - Location to validate
 * @returns {boolean} True if valid
 */
function isValidLocation(location) {
    return location &&
           typeof location.id === 'string' &&
           typeof location.name === 'string' &&
           (location.type === 'attraction' || location.type === 'restaurant') &&
           (location.category === 'cultural' || location.category === 'scenic' || location.category === 'culinary') &&
           location.coordinates &&
           typeof location.coordinates.x === 'number' &&
           typeof location.coordinates.y === 'number' &&
           typeof location.isUnlocked === 'boolean' &&
           Array.isArray(location.images) &&
           typeof location.description === 'string' &&
           typeof location.city === 'string' &&
           typeof location.province === 'string';
}

/**
 * Validates a check-in object
 * @param {CheckIn} checkIn - Check-in to validate
 * @returns {boolean} True if valid
 */
function isValidCheckIn(checkIn) {
    return checkIn &&
           typeof checkIn.id === 'string' &&
           typeof checkIn.locationId === 'string' &&
           checkIn.timestamp instanceof Date &&
           Array.isArray(checkIn.savedImages) &&
           typeof checkIn.moodLog === 'string' &&
           typeof checkIn.day === 'number' &&
           checkIn.day > 0;
}

/**
 * Validates a travel session object
 * @param {TravelSession} session - Session to validate
 * @returns {boolean} True if valid
 */
function isValidTravelSession(session) {
    return session &&
           typeof session.day === 'number' &&
           session.day > 0 &&
           session.startTime instanceof Date &&
           (session.endTime === null || session.endTime instanceof Date) &&
           Array.isArray(session.checkIns) &&
           session.checkIns.every(checkIn => isValidCheckIn(checkIn)) &&
           typeof session.isActive === 'boolean';
}

/**
 * Creates a new traveler profile with default values
 * @param {string} name - Traveler name
 * @param {number} avatarId - Avatar selection (1-6)
 * @returns {TravelerProfile} New profile object
 */
function createTravelerProfile(name, avatarId) {
    return {
        id: generateUniqueId(),
        name: name.trim(),
        avatarId: avatarId,
        createdAt: new Date(),
        preferences: {
            cultural: 0,
            scenic: 0,
            culinary: 0,
            totalMoodLogs: 0
        }
    };
}

/**
 * Creates a new check-in record
 * @param {string} locationId - Location ID
 * @param {string[]} savedImages - Saved image URLs
 * @param {string} moodLog - Mood log text
 * @param {number} day - Current game day
 * @returns {CheckIn} New check-in object
 */
function createCheckIn(locationId, savedImages, moodLog, day) {
    return {
        id: generateUniqueId(),
        locationId: locationId,
        timestamp: new Date(),
        savedImages: savedImages || [],
        moodLog: moodLog || '',
        day: day
    };
}

/**
 * Creates a new travel session
 * @param {number} day - Day number
 * @returns {TravelSession} New session object
 */
function createTravelSession(day) {
    return {
        day: day,
        startTime: new Date(),
        endTime: null,
        checkIns: [],
        isActive: true
    };
}

/**
 * Generates a unique identifier
 * @returns {string} Unique ID
 */
function generateUniqueId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        PREFERENCE_KEYWORDS,
        AVATAR_CONFIG,
        DEFAULT_GAME_SETTINGS,
        isValidTravelerProfile,
        isValidPreferenceProfile,
        isValidLocation,
        isValidCheckIn,
        isValidTravelSession,
        createTravelerProfile,
        createCheckIn,
        createTravelSession,
        generateUniqueId
    };
}