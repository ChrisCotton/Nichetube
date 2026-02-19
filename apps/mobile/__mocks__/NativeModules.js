export default {
    UIManager: {
        RCTView: () => { },
    },
    RNGestureHandlerModule: {
        attachGestureHandler: jest.fn(),
        createGestureHandler: jest.fn(),
        dropGestureHandler: jest.fn(),
        updateGestureHandler: jest.fn(),
        State: {},
        Directions: {},
    },
    PlatformConstants: {
        forceTouchAvailable: false,
    },
    NativeUnimoduleProxy: {
        modulesConstants: {
            mockDefinition: {
                ExponentConstants: {
                    experienceUrl: {
                        type: 'string',
                        mock: 'exp://127.0.0.1:19000',
                    }
                }
            }
        },
        viewManagersMetadata: {},
    },
};
