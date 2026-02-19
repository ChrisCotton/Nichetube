import React from 'react';
import { useRouter } from 'expo-router';
import FeedScreen from '../../screens/FeedScreen';
import { VideoCardData } from '../../components/VideoCard';

export default function HomeScreen() {
    const router = useRouter();

    const handleVideoPress = (video: VideoCardData) => {
        router.push({
            pathname: '/video/[id]',
            params: { id: video.id },
        });
    };

    return <FeedScreen onVideoPress={handleVideoPress} />;
}
