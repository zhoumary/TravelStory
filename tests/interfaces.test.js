/**
 * Unit tests for interfaces and validation functions
 */

// Load the interfaces module
const fs = require('fs');
const path = require('path');

// Read and evaluate the interfaces.js file
const interfacesPath = path.join(__dirname, '../js/interfaces.js');
const interfacesCode = fs.readFileSync(interfacesPath, 'utf8');

// Create a mock module environment
const module = { exports: {} };
eval(interfacesCode);

const {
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
} = module.exports;

describe('Interfaces and Validation', () => {
    describe('Constants', () => {
        test('PREFERENCE_KEYWORDS should contain all required categories', () => {
            expect(PREFERENCE_KEYWORDS).toHaveProperty('cultural');
            expect(PREFERENCE_KEYWORDS).toHaveProperty('scenic');
            expect(PREFERENCE_KEYWORDS).toHaveProperty('culinary');
            
            expect(Array.isArray(PREFERENCE_KEYWORDS.cultural)).toBe(true);
            expect(Array.isArray(PREFERENCE_KEYWORDS.scenic)).toBe(true);
            expect(Array.isArray(PREFERENCE_KEYWORDS.culinary)).toBe(true);
            
            expect(PREFERENCE_KEYWORDS.cultural.length).toBeGreaterThan(0);
            expect(PREFERENCE_KEYWORDS.scenic.length).toBeGreaterThan(0);
            expect(PREFERENCE_KEYWORDS.culinary.length).toBeGreaterThan(0);
        });

        test('AVATAR_CONFIG should have correct structure', () => {
            expect(AVATAR_CONFIG.count).toBe(6);
            expect(typeof AVATAR_CONFIG.basePath).toBe('string');
            expect(typeof AVATAR_CONFIG.fileExtension).toBe('string');
        });

        test('DEFAULT_GAME_SETTINGS should have correct values', () => {
            expect(DEFAULT_GAME_SETTINGS.sessionDuration).toBe(600000); // 10 minutes
            expect(DEFAULT_GAME_SETTINGS.startingLocation).toBe('tianfu-square');
            expect(DEFAULT_GAME_SETTINGS.initialUnlockCount).toBe(3);
        });
    });

    describe('Validation Functions', () => {
        describe('isValidTravelerProfile', () => {
            test('should validate correct traveler profile', () => {
                const profile = global.testUtils.createTestProfile();
                expect(isValidTravelerProfile(profile)).toBe(true);
            });

            test('should reject profile with invalid name', () => {
                const profile = global.testUtils.createTestProfile({ name: '' });
                expect(isValidTravelerProfile(profile)).toBe(false);
            });

            test('should reject profile with invalid avatar ID', () => {
                const profile = global.testUtils.createTestProfile({ avatarId: 0 });
                expect(isValidTravelerProfile(profile)).toBe(false);
                
                const profile2 = global.testUtils.createTestProfile({ avatarId: 7 });
                expect(isValidTravelerProfile(profile2)).toBe(false);
            });

            test('should reject profile with invalid preferences', () => {
                const profile = global.testUtils.createTestProfile({
                    preferences: { cultural: -1, scenic: 0.5, culinary: 0.2, totalMoodLogs: 0 }
                });
                expect(isValidTravelerProfile(profile)).toBe(false);
            });
        });

        describe('isValidLocation', () => {
            test('should validate correct location', () => {
                const location = global.testUtils.createTestLocation();
                expect(isValidLocation(location)).toBe(true);
            });

            test('should reject location with invalid type', () => {
                const location = global.testUtils.createTestLocation({ type: 'invalid' });
                expect(isValidLocation(location)).toBe(false);
            });

            test('should reject location with invalid category', () => {
                const location = global.testUtils.createTestLocation({ category: 'invalid' });
                expect(isValidLocation(location)).toBe(false);
            });
        });

        describe('isValidCheckIn', () => {
            test('should validate correct check-in', () => {
                const checkIn = global.testUtils.createTestCheckIn();
                expect(isValidCheckIn(checkIn)).toBe(true);
            });

            test('should reject check-in with invalid day', () => {
                const checkIn = global.testUtils.createTestCheckIn({ day: 0 });
                expect(isValidCheckIn(checkIn)).toBe(false);
            });
        });
    });

    describe('Creation Functions', () => {
        describe('createTravelerProfile', () => {
            test('should create valid traveler profile', () => {
                const profile = createTravelerProfile('Test User', 3);
                
                expect(isValidTravelerProfile(profile)).toBe(true);
                expect(profile.name).toBe('Test User');
                expect(profile.avatarId).toBe(3);
                expect(profile.preferences.cultural).toBe(0);
                expect(profile.preferences.scenic).toBe(0);
                expect(profile.preferences.culinary).toBe(0);
                expect(profile.preferences.totalMoodLogs).toBe(0);
            });

            test('should trim whitespace from name', () => {
                const profile = createTravelerProfile('  Test User  ', 1);
                expect(profile.name).toBe('Test User');
            });
        });

        describe('createCheckIn', () => {
            test('should create valid check-in', () => {
                const checkIn = createCheckIn('loc-1', ['img1.jpg'], 'Great place!', 1);
                
                expect(isValidCheckIn(checkIn)).toBe(true);
                expect(checkIn.locationId).toBe('loc-1');
                expect(checkIn.savedImages).toEqual(['img1.jpg']);
                expect(checkIn.moodLog).toBe('Great place!');
                expect(checkIn.day).toBe(1);
            });

            test('should handle empty arrays and strings', () => {
                const checkIn = createCheckIn('loc-1', null, null, 1);
                
                expect(checkIn.savedImages).toEqual([]);
                expect(checkIn.moodLog).toBe('');
            });
        });

        describe('createTravelSession', () => {
            test('should create valid travel session', () => {
                const session = createTravelSession(1);
                
                expect(isValidTravelSession(session)).toBe(true);
                expect(session.day).toBe(1);
                expect(session.isActive).toBe(true);
                expect(session.endTime).toBeNull();
                expect(session.checkIns).toEqual([]);
            });
        });

        describe('generateUniqueId', () => {
            test('should generate unique IDs', () => {
                const id1 = generateUniqueId();
                const id2 = generateUniqueId();
                
                expect(typeof id1).toBe('string');
                expect(typeof id2).toBe('string');
                expect(id1).not.toBe(id2);
                expect(id1.length).toBeGreaterThan(0);
            });
        });
    });
});