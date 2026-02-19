import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { VideoCardData } from '../utils/mockData';

interface LibraryState {
    savedVideos: VideoCardData[];
    saveVideo: (video: VideoCardData) => void;
    removeVideo: (videoId: string) => void;
    isSaved: (videoId: string) => boolean;
}

export const useLibraryStore = create<LibraryState>()(
    persist(
        (set, get) => ({
            savedVideos: [],
            saveVideo: (video) => {
                const { savedVideos } = get();
                if (!savedVideos.find((v) => v.id === video.id)) {
                    set({ savedVideos: [video, ...savedVideos] });
                }
            },
            removeVideo: (videoId) => {
                set({
                    savedVideos: get().savedVideos.filter((v) => v.id !== videoId),
                });
            },
            isSaved: (videoId) => {
                return !!get().savedVideos.find((v) => v.id === videoId);
            },
        }),
        {
            name: 'nichestream-library',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
