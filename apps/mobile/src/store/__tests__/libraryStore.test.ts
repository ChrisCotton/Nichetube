import { useLibraryStore } from '../libraryStore';
import { VideoCardData } from '../../utils/mockData';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
    setItem: jest.fn(),
    getItem: jest.fn(),
    removeItem: jest.fn(),
}));

const MOCK_VIDEO: VideoCardData = {
    id: 'test-video-1',
    title: 'Test Video',
    thumbnailUrl: 'http://example.com/thumb.jpg',
    videoUrl: 'http://example.com/video.mp4',
    cleanStreamUrl: null,
    platform: 'YOUTUBE',
    duration: 120,
    publishedAt: new Date().toISOString(),
    channel: { name: 'Test Channel', avatarUrl: null },
};

describe('libraryStore', () => {
    beforeEach(() => {
        // Reset store state
        useLibraryStore.setState({ savedVideos: [] });
    });

    it('should save a video', () => {
        useLibraryStore.getState().saveVideo(MOCK_VIDEO);

        const state = useLibraryStore.getState();
        expect(state.savedVideos).toHaveLength(1);
        expect(state.savedVideos[0]).toEqual(MOCK_VIDEO);
        expect(state.isSaved(MOCK_VIDEO.id)).toBe(true);
    });

    it('should not duplicate saved video', () => {
        useLibraryStore.getState().saveVideo(MOCK_VIDEO);
        useLibraryStore.getState().saveVideo(MOCK_VIDEO);

        const state = useLibraryStore.getState();
        expect(state.savedVideos).toHaveLength(1);
    });

    it('should remove a video', () => {
        useLibraryStore.getState().saveVideo(MOCK_VIDEO);
        expect(useLibraryStore.getState().isSaved(MOCK_VIDEO.id)).toBe(true);

        useLibraryStore.getState().removeVideo(MOCK_VIDEO.id);

        const state = useLibraryStore.getState();
        expect(state.savedVideos).toHaveLength(0);
        expect(state.isSaved(MOCK_VIDEO.id)).toBe(false);
    });
});
