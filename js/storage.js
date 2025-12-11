/**
 * LocalStorage utilities for game state persistence
 * Handles saving and loading of game data with error handling and data validation
 */

class StorageManager {
    constructor() {
        this.STORAGE_KEYS = {
            GAME_STATE: 'traveler_log_game_state',
            PROFILE: 'traveler_log_profile',
            MAP_STATE: 'traveler_log_map',
            TRAVEL_HISTORY: 'traveler_log_history',
            SETTINGS: 'traveler_log_settings'
        };
        
        this.STORAGE_VERSION = '1.0.0';
        this.MAX_STORAGE_SIZE = 5 * 1024 * 1024; // 5MB limit
    }

    /**
     * Checks if localStorage is available
     * @returns {boolean} True if localStorage is supported
     */
    isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            console.warn('LocalStorage not available:', e);
            return false;
        }
    }

    /**
     * Gets the current storage usage in bytes
     * @returns {number} Storage usage in bytes
     */
    getStorageUsage() {
        if (!this.isStorageAvailable()) return 0;
        
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length + key.length;
            }
        }
        return total;
    }

    /**
     * Checks if there's enough storage space for new data
     * @param {string} data - Data to be stored
     * @returns {boolean} True if there's enough space
     */
    hasStorageSpace(data) {
        const currentUsage = this.getStorageUsage();
        const dataSize = JSON.stringify(data).length;
        return (currentUsage + dataSize) < this.MAX_STORAGE_SIZE;
    }

    /**
     * Safely stores data in localStorage with error handling
     * @param {string} key - Storage key
     * @param {any} data - Data to store
     * @returns {boolean} True if successful
     */
    setItem(key, data) {
        if (!this.isStorageAvailable()) {
            console.warn('Storage not available, cannot save:', key);
            return false;
        }

        try {
            const serializedData = JSON.stringify({
                version: this.STORAGE_VERSION,
                timestamp: new Date().toISOString(),
                data: data
            });

            if (!this.hasStorageSpace(serializedData)) {
                console.warn('Not enough storage space for:', key);
                this.cleanupOldData();
                
                if (!this.hasStorageSpace(serializedData)) {
                    console.error('Still not enough space after cleanup');
                    return false;
                }
            }

            localStorage.setItem(key, serializedData);
            return true;
        } catch (error) {
            console.error('Error saving to storage:', key, error);
            return false;
        }
    }

    /**
     * Safely retrieves data from localStorage with error handling
     * @param {string} key - Storage key
     * @param {any} defaultValue - Default value if not found
     * @returns {any} Retrieved data or default value
     */
    getItem(key, defaultValue = null) {
        if (!this.isStorageAvailable()) {
            return defaultValue;
        }

        try {
            const item = localStorage.getItem(key);
            if (!item) {
                return defaultValue;
            }

            const parsed = JSON.parse(item);
            
            // Check version compatibility
            if (parsed.version !== this.STORAGE_VERSION) {
                console.warn('Storage version mismatch for:', key);
                // Could implement migration logic here
                return defaultValue;
            }

            return parsed.data;
        } catch (error) {
            console.error('Error loading from storage:', key, error);
            return defaultValue;
        }
    }

    /**
     * Removes an item from localStorage
     * @param {string} key - Storage key
     * @returns {boolean} True if successful
     */
    removeItem(key) {
        if (!this.isStorageAvailable()) {
            return false;
        }

        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing from storage:', key, error);
            return false;
        }
    }

    /**
     * Clears all game-related data from localStorage
     * @returns {boolean} True if successful
     */
    clearAllGameData() {
        if (!this.isStorageAvailable()) {
            return false;
        }

        try {
            Object.values(this.STORAGE_KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
            return true;
        } catch (error) {
            console.error('Error clearing game data:', error);
            return false;
        }
    }

    /**
     * Cleans up old or corrupted data to free storage space
     */
    cleanupOldData() {
        if (!this.isStorageAvailable()) return;

        // Remove old travel history entries (keep only last 30 days)
        const history = this.getTravelHistory();
        if (history.length > 30) {
            const recentHistory = history.slice(-30);
            this.saveTravelHistory(recentHistory);
        }

        // Remove any corrupted entries
        Object.values(this.STORAGE_KEYS).forEach(key => {
            try {
                const item = localStorage.getItem(key);
                if (item) {
                    JSON.parse(item);
                }
            } catch (error) {
                console.warn('Removing corrupted storage item:', key);
                localStorage.removeItem(key);
            }
        });
    }

    // Game-specific storage methods

    /**
     * Saves the complete game state
     * @param {GameState} gameState - Complete game state
     * @returns {boolean} True if successful
     */
    saveGameState(gameState) {
        return this.setItem(this.STORAGE_KEYS.GAME_STATE, gameState);
    }

    /**
     * Loads the complete game state
     * @returns {GameState|null} Game state or null if not found
     */
    loadGameState() {
        return this.getItem(this.STORAGE_KEYS.GAME_STATE);
    }

    /**
     * Saves traveler profile
     * @param {TravelerProfile} profile - Traveler profile
     * @returns {boolean} True if successful
     */
    saveProfile(profile) {
        return this.setItem(this.STORAGE_KEYS.PROFILE, profile);
    }

    /**
     * Loads traveler profile
     * @returns {TravelerProfile|null} Profile or null if not found
     */
    loadProfile() {
        return this.getItem(this.STORAGE_KEYS.PROFILE);
    }

    /**
     * Saves map state
     * @param {GameMap} mapState - Map state
     * @returns {boolean} True if successful
     */
    saveMapState(mapState) {
        return this.setItem(this.STORAGE_KEYS.MAP_STATE, mapState);
    }

    /**
     * Loads map state
     * @returns {GameMap|null} Map state or null if not found
     */
    loadMapState() {
        return this.getItem(this.STORAGE_KEYS.MAP_STATE);
    }

    /**
     * Saves travel history
     * @param {TravelSession[]} history - Travel history
     * @returns {boolean} True if successful
     */
    saveTravelHistory(history) {
        return this.setItem(this.STORAGE_KEYS.TRAVEL_HISTORY, history);
    }

    /**
     * Loads travel history
     * @returns {TravelSession[]} Travel history array
     */
    getTravelHistory() {
        return this.getItem(this.STORAGE_KEYS.TRAVEL_HISTORY, []);
    }

    /**
     * Adds a completed session to travel history
     * @param {TravelSession} session - Completed session
     * @returns {boolean} True if successful
     */
    addToTravelHistory(session) {
        const history = this.getTravelHistory();
        history.push(session);
        return this.saveTravelHistory(history);
    }

    /**
     * Saves game settings
     * @param {GameSettings} settings - Game settings
     * @returns {boolean} True if successful
     */
    saveSettings(settings) {
        return this.setItem(this.STORAGE_KEYS.SETTINGS, settings);
    }

    /**
     * Loads game settings
     * @returns {GameSettings} Game settings with defaults
     */
    loadSettings() {
        return this.getItem(this.STORAGE_KEYS.SETTINGS, DEFAULT_GAME_SETTINGS);
    }

    /**
     * Checks if a saved game exists
     * @returns {boolean} True if saved game exists
     */
    hasSavedGame() {
        return this.loadProfile() !== null;
    }

    /**
     * Creates a backup of current game data
     * @returns {string|null} JSON string of backup data or null if failed
     */
    createBackup() {
        try {
            const backup = {
                version: this.STORAGE_VERSION,
                timestamp: new Date().toISOString(),
                profile: this.loadProfile(),
                mapState: this.loadMapState(),
                travelHistory: this.getTravelHistory(),
                settings: this.loadSettings()
            };
            return JSON.stringify(backup);
        } catch (error) {
            console.error('Error creating backup:', error);
            return null;
        }
    }

    /**
     * Restores game data from backup
     * @param {string} backupData - JSON backup data
     * @returns {boolean} True if successful
     */
    restoreFromBackup(backupData) {
        try {
            const backup = JSON.parse(backupData);
            
            if (backup.version !== this.STORAGE_VERSION) {
                console.warn('Backup version mismatch');
                return false;
            }

            let success = true;
            if (backup.profile) success &= this.saveProfile(backup.profile);
            if (backup.mapState) success &= this.saveMapState(backup.mapState);
            if (backup.travelHistory) success &= this.saveTravelHistory(backup.travelHistory);
            if (backup.settings) success &= this.saveSettings(backup.settings);

            return success;
        } catch (error) {
            console.error('Error restoring backup:', error);
            return false;
        }
    }
}

// Create global storage manager instance
const storageManager = new StorageManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { StorageManager, storageManager };
}