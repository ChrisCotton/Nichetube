import React from 'react';
import { View, Text, StyleSheet, FlatList, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useLibraryStore } from '../../store/libraryStore';
import VideoCard, { type VideoCardData } from '../../components/VideoCard';

export default function LibraryScreen() {
    const router = useRouter();
    const savedVideos = useLibraryStore((state) => state.savedVideos);

    const handleVideoPress = (video: VideoCardData) => {
        router.push({
            pathname: '/video/[id]',
            params: { id: video.id },
        });
    };

    const renderItem = ({ item }: { item: VideoCardData }) => (
        <VideoCard video={item} onPress={handleVideoPress} />
    );

    const renderEmptyState = () => (
        <View style={styles.emptyState}>
            <View style={styles.iconContainer}>
                <Ionicons name="bookmark-outline" size={64} color="#4b5563" />
            </View>
            <Text style={styles.emptyTitle}>No saved videos</Text>
            <Text style={styles.emptySubtitle}>
                Videos you bookmark will appear here for easy access.
            </Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="light-content" />
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Library</Text>
            </View>

            <FlatList
                data={savedVideos}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={[
                    styles.listContent,
                    savedVideos.length === 0 && styles.listContentEmpty,
                ]}
                ListEmptyComponent={renderEmptyState}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0f13',
    },
    header: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#27273a',
    },
    headerTitle: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
    },
    listContent: {
        paddingTop: 16,
        paddingBottom: 20,
    },
    listContentEmpty: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
    },
    iconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#1a1a24',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    emptyTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 8,
        textAlign: 'center',
    },
    emptySubtitle: {
        color: '#9ca3af',
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
    },
});
