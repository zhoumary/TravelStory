/**
 * Unit tests for storage functionality
 */

// Load the storage module
const fs = require('fs');
const path = require('path');

// Read and evaluate the storage.js file
const storagePath = path.join(__dirname, '../js/storage.js');
const storageCode = fs.readFileSync(storagePath, 'utf8');

// Mock DEFAULT_GAME_SETTINGS for storage tests
global.DEFAULT_GAME_SETTINGS = {
    sessionDuration: 600000,
    startingLocation: 'tianfu-square',
    initialUnlockCount: 3
};

// Create a mock module environment
const module = { exports: {} };
eval(storageCode);

const { StorageManager } = module.exports;

describe('Storage Manager', () => {
    let storageManager;

    beforeEach(() => {
        storageManager = new StorageManager();
        global.testUtils.resetStorage();
    });

    describe('Basic Storage Operations', () => {
        test('should detect localStorage availability', () => {
            expect(storageManager.isStorageAvailable()).toBe(true);
        });

        test('should store and retrieve data correctly', () => {
            const testData = { test: 'value', number: 42 };
            const success = storageManager.setItem('test-key', testData);
            
            expect(success).toBe(true);
            
            const retrieved = storageManager.getItem('test-key');
            expect(retrieved).toEqual(testData);
        });

        test('should return default value for non-existent keys', () => {
            const defaultValue = { default: true };
            const result = storageManager.getItem('non-existent', defaultValue);
            
            expect(result).toEqual(defaultValue);
        });

        test('should remove items correctly', () => {
            storageManager.setItem('test-key', { data: 'test' });
            expect(storageManager.getItem('test-key')).not.toBeNull();
            
            const success = storageManager.removeItem('test-key');
            expect(success).toBe(true);
            expect(storageManager.getItem('test-key')).toBeNull();
        });
    });

    describe('Game-Specific Storage', () => {
        test('should save and load traveler profile', () => {
            const profile = global.testUtils.createTestProfile();
            
            const saveSuccess = storageManager.saveProfile(profile);
            expect(saveSuccess).toBe(true);
            
            const loadedProfile = storageManager.loadProfile();
            expect(loadedProfile).toEqual(profile);
        });

        test('should save and load map state', () => {
            const mapState = {
                locations: [global.testUtils.createTestLocation()],
                currentPosition: { x: 100, y: 200 },
                unlockedLocationIds: ['test-location-id']
            };
            
            const saveSuccess = storageManager.saveMapState(mapState);
            expect(saveSuccess).toBe(true);
            
            const loadedMapState = storageManager.loadMapState();
            expect(loadedMapState).toEqual(mapState);
        });

        test('should manage travel history', () => {
            const session1 = global.testUtils.createTestSession({ day: 1 });
            const session2 = global.testUtils.createTestSession({ day: 2 });
            
            // Add sessions to history
            storageManager.addToTravelHistory(session1);
            storageManager.addToTravelHistory(session2);
            
            const history = storageManager.getTravelHistory();
            expect(history).toHaveLength(2);
            expect(history[0]).toEqual(session1);
            expect(history[1]).toEqual(session2);
        });

        test('should load settings with defaults', () => {
            const settings = storageManager.loadSettings();
            expect(settings).toEqual(global.DEFAULT_GAME_SETTINGS);
        });

        test('should detect saved game existence', () => {
            expect(storageManager.hasSavedGame()).toBe(false);
            
            const profile = global.testUtils.createTestProfile();
            storageManager.saveProfile(profile);
            
            expect(storageManager.hasSavedGame()).toBe(true);
        });
    });

    describe('Data Validation and Error Handling', () => {
        test('should handle corrupted JSON gracefully', () => {
            // Manually set corrupted data
            localStorage.setItem('test-key', 'invalid-json{');
            
            const result = storageManager.getItem('test-key', 'default');
            expect(result).toBe('default');
        });

        test('should handle version mismatches', () => {
            // Manually set data with wrong version
            const wrongVersionData = JSON.stringify({
                version: '0.0.1',
                timestamp: new Date().toISOString(),
                data: { test: 'data' }
            });
            localStorage.setItem('test-key', wrongVersionData);
            
            const result = storageManager.getItem('test-key', 'default');
            expect(result).toBe('default');
        });

        test('should clear all game data', () => {
            // Add some test data
            storageManager.saveProfile(global.testUtils.createTestProfile());
            storageManager.saveMapState({ locations: [], currentPosition: { x: 0, y: 0 }, unlockedLocationIds: [] });
            
            expect(storageManager.hasSavedGame()).toBe(true);
            
            const success = storageManager.clearAllGameData();
            expect(success).toBe(true);
            expect(storageManager.hasSavedGame()).toBe(false);
        });
    });

    describe('Backup and Restore', () => {
        test('should create backup of game data', () => {
            const profile = global.testUtils.createTestProfile();
            const mapState = {
                locations: [],
                currentPosition: { x: 0, y: 0 },
                unlockedLocationIds: []
            };
            
            storageManager.saveProfile(profile);
            storageManager.saveMapState(mapState);
            
            const backup = storageManager.createBackup();
            expect(backup).not.toBeNull();
            
            const parsed = JSON.parse(backup);
            expect(parsed.profile).toEqual(profile);
            expect(parsed.mapState).toEqual(mapState);
        });

        test('should restore from backup', () => {
            const profile = global.testUtils.createTestProfile();
            const backup = JSON.stringify({
                version: '1.0.0',
                timestamp: new Date().toISOString(),
                profile: profile,
                mapState: null,
                travelHistory: [],
                settings: global.DEFAULT_GAME_SETTINGS
            });
            
            const success = storageManager.restoreFromBackup(backup);
            expect(success).toBe(true);
            
            const restoredProfile = storageManager.loadProfile();
            expect(restoredProfile).toEqual(profile);
        });
    });

    describe('Storage Space Management', () => {
        test('should calculate storage usage', () => {
            const usage1 = storageManager.getStorageUsage();
            
            storageManager.setItem('test-data', { large: 'data'.repeat(100) });
            
            const usage2 = storageManager.getStorageUsage();
            expect(usage2).toBeGreaterThan(usage1);
        });

        test('should check storage space availability', () => {
            const smallData = { small: 'data' };
            expect(storageManager.hasStorageSpace(smallData)).toBe(true);
        });
    });
});