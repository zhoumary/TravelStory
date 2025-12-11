/**
 * Jest test setup file
 * Configures the testing environment for the Traveler Log Game
 */

// Mock localStorage for testing
const localStorageMock = {
    store: {},
    getItem: function(key) {
        return this.store[key] || null;
    },
    setItem: function(key, value) {
        this.store[key] = value.toString();
    },
    removeItem: function(key) {
        delete this.store[key];
    },
    clear: function() {
        this.store = {};
    }
};

Object.defineProperty(window, 'localStorage', {
    value: localStorageMock
});

// Mock Canvas API for map testing
HTMLCanvasElement.prototype.getContext = jest.fn(() => ({
    fillRect: jest.fn(),
    clearRect: jest.fn(),
    getImageData: jest.fn(() => ({ data: new Array(4) })),
    putImageData: jest.fn(),
    createImageData: jest.fn(() => ({ data: new Array(4) })),
    setTransform: jest.fn(),
    drawImage: jest.fn(),
    save: jest.fn(),
    fillText: jest.fn(),
    restore: jest.fn(),
    beginPath: jest.fn(),
    moveTo: jest.fn(),
    lineTo: jest.fn(),
    closePath: jest.fn(),
    stroke: jest.fn(),
    translate: jest.fn(),
    scale: jest.fn(),
    rotate: jest.fn(),
    arc: jest.fn(),
    fill: jest.fn(),
    measureText: jest.fn(() => ({ width: 0 })),
    transform: jest.fn(),
    rect: jest.fn(),
    clip: jest.fn(),
}));

// Mock Image constructor for testing
global.Image = class {
    constructor() {
        setTimeout(() => {
            if (this.onload) this.onload();
        }, 0);
    }
};

// Mock Date.now for consistent testing
const mockDateNow = jest.spyOn(Date, 'now');
mockDateNow.mockReturnValue(1640995200000); // Fixed timestamp: 2022-01-01 00:00:00 UTC

// Global test utilities
global.testUtils = {
    // Create a valid traveler profile for testing
    createTestProfile: (overrides = {}) => ({
        id: 'test-profile-id',
        name: 'Test Traveler',
        avatarId: 1,
        createdAt: new Date('2022-01-01'),
        preferences: {
            cultural: 0.3,
            scenic: 0.5,
            culinary: 0.2,
            totalMoodLogs: 5
        },
        ...overrides
    }),

    // Create a valid location for testing
    createTestLocation: (overrides = {}) => ({
        id: 'test-location-id',
        name: 'Test Location',
        type: 'attraction',
        category: 'cultural',
        coordinates: { x: 100, y: 200 },
        isUnlocked: true,
        images: ['test-image-1.jpg', 'test-image-2.jpg'],
        description: 'A test location for unit testing',
        city: 'Chengdu',
        province: 'Sichuan',
        ...overrides
    }),

    // Create a valid check-in for testing
    createTestCheckIn: (overrides = {}) => ({
        id: 'test-checkin-id',
        locationId: 'test-location-id',
        timestamp: new Date('2022-01-01T10:00:00Z'),
        savedImages: ['saved-image-1.jpg'],
        moodLog: 'This is a test mood log entry.',
        day: 1,
        ...overrides
    }),

    // Create a valid travel session for testing
    createTestSession: (overrides = {}) => ({
        day: 1,
        startTime: new Date('2022-01-01T09:00:00Z'),
        endTime: new Date('2022-01-01T19:00:00Z'),
        checkIns: [],
        isActive: false,
        ...overrides
    }),

    // Reset localStorage mock
    resetStorage: () => {
        localStorageMock.clear();
    },

    // Wait for async operations in tests
    waitFor: (ms = 0) => new Promise(resolve => setTimeout(resolve, ms))
};

// Setup and teardown
beforeEach(() => {
    // Clear localStorage before each test
    global.testUtils.resetStorage();
    
    // Reset DOM
    document.body.innerHTML = '';
    
    // Reset any global state
    if (typeof window !== 'undefined') {
        // Clear any global game state
        delete window.gameManager;
        delete window.currentGameState;
    }
});

afterEach(() => {
    // Clean up any timers
    jest.clearAllTimers();
    
    // Clear any mocks
    jest.clearAllMocks();
});

// Console error handling for tests
const originalError = console.error;
beforeAll(() => {
    console.error = (...args) => {
        // Only show errors that aren't expected test errors
        if (!args[0]?.toString().includes('Warning: ReactDOM.render is no longer supported')) {
            originalError.call(console, ...args);
        }
    };
});

afterAll(() => {
    console.error = originalError;
    mockDateNow.mockRestore();
});