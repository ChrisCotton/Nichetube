import { useLocalSearchParams, useRouter } from 'expo-router';
import { View, Text, ActivityIndicator } from 'react-native';
import PlayerScreen from '../../screens/PlayerScreen';
import { MOCK_VIDEOS } from '../../utils/mockData';

export default function VideoScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();

    const video = MOCK_VIDEOS.find((v) => v.id === id);

    if (!video) {
        return (
            <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: '#fff' }}>Video not found</Text>
            </View>
        );
    }

    return (
        <PlayerScreen
            video={video}
            onBack={() => router.back()}
        />
    );
}
