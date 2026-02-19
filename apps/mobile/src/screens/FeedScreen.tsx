/**
 * FeedScreen — Unified niche video feed with infinite scroll.
 *
 * Consumes the tRPC `niche.getFeed` endpoint for instant-load paginated content.
 * Users can filter by platform using the horizontal chip bar.
 */

import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    RefreshControl,
    ActivityIndicator,
    SafeAreaView,
    StatusBar,
    TextInput,
} from 'react-native';
import VideoCard, { type VideoCardData } from '../components/VideoCard';
import { PLATFORM_CONFIG, type PlatformKey } from '../utils/constants';
import { trpc } from '../utils/trpc';

// ── Mock data for standalone development ─────────────────
// Replace with tRPC calls when the backend is connected:
//   const { data, fetchNextPage, hasNextPage, isLoading } = trpc.niche.getFeed.useInfiniteQuery(...)

const MOCK_VIDEOS: VideoCardData[] = [
    {
        id: '1',
        title: 'How to Frame a House from Start to Finish',
        thumbnailUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
        videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        cleanStreamUrl: null,
        platform: 'YOUTUBE',
        duration: 1820,
        publishedAt: '2025-11-15T00:00:00Z',
        channel: { name: 'Essential Craftsman', avatarUrl: null },
    },
    {
        id: '2',
        title: 'Commercial Concrete Pour — Time Lapse',
        thumbnailUrl: null,
        videoUrl: 'https://vimeo.com/123456789',
        cleanStreamUrl: null,
        platform: 'VIMEO',
        duration: 420,
        publishedAt: '2025-12-01T00:00:00Z',
        channel: { name: 'BuildCraft Films', avatarUrl: null },
    },
    {
        id: '3',
        title: 'MASSIVE Excavator Moving Earth — Heavy Equipment',
        thumbnailUrl: null,
        videoUrl: 'https://rumble.com/v-demo.html',
        cleanStreamUrl: 'https://sp.rmbl.ws/demo.mp4',
        platform: 'RUMBLE',
        duration: 900,
        publishedAt: '2025-10-20T00:00:00Z',
        channel: { name: 'Heavy Iron Channel', avatarUrl: null },
    },
    {
        id: '4',
        title: 'Off-Grid Cabin Build — Episode 1: Foundation',
        thumbnailUrl: null,
        videoUrl: 'https://odysee.com/@builder:a/cabin-ep1',
        cleanStreamUrl: null,
        platform: 'ODYSEE',
        duration: 2400,
        publishedAt: '2025-09-10T00:00:00Z',
        channel: { name: 'Wild Builds', avatarUrl: null },
    },
    {
        id: '5',
        title: 'Crane Operations — Safety and Best Practices',
        thumbnailUrl: null,
        videoUrl: 'https://www.dailymotion.com/video/x-demo',
        cleanStreamUrl: null,
        platform: 'DAILYMOTION',
        duration: 1100,
        publishedAt: '2026-01-05T00:00:00Z',
        channel: { name: 'SafetyFirst Media', avatarUrl: null },
    },
];

const PLATFORM_FILTERS: Array<{ key: PlatformKey | 'ALL'; label: string }> = [
    { key: 'ALL', label: '🔥 All' },
    { key: 'YOUTUBE', label: '▶ YouTube' },
    { key: 'RUMBLE', label: '⚡ Rumble' },
    { key: 'ODYSEE', label: '◎ Odysee' },
    { key: 'VIMEO', label: '◉ Vimeo' },
    { key: 'BITCHUTE', label: '⬡ BitChute' },
    { key: 'DAILYMOTION', label: '◆ Daily' },
];

interface FeedScreenProps {
    onVideoPress?: (video: VideoCardData) => void;
}

export default function FeedScreen({ onVideoPress }: FeedScreenProps) {
    const [activePlatform, setActivePlatform] = useState<PlatformKey | 'ALL'>('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedNicheId, setSelectedNicheId] = useState<string | null>(null);

    // 1. Fetch available niches
    const nichesQuery = trpc.niche.list.useQuery();
    const niches = nichesQuery.data ?? [];

    // Set default niche (Construction) once data loads
    React.useEffect(() => {
        if (niches.length > 0 && !selectedNicheId) {
            setSelectedNicheId(niches[0].id);
        }
    }, [niches, selectedNicheId]);

    const activeNiche = niches.find(n => n.id === selectedNicheId);

    // 2. Infinite Feed Query
    const feedQuery = trpc.niche.getFeed.useInfiniteQuery(
        {
            nicheId: selectedNicheId ?? '',
            platform: activePlatform === 'ALL' ? undefined : activePlatform,
            limit: 10,
        },
        {
            enabled: !!selectedNicheId,
            getNextPageParam: (lastPage) => lastPage.nextCursor,
        }
    );

    // 3. Search Query
    const searchQueryResult = trpc.niche.search.useQuery(
        {
            query: searchQuery,
            nicheId: selectedNicheId ?? undefined,
        },
        {
            enabled: searchQuery.length > 2,
        }
    );

    const videos = searchQuery.length > 2
        ? searchQueryResult.data?.videos ?? []
        : feedQuery.data?.pages.flatMap((page) => page.videos) ?? [];

    const handleRefresh = useCallback(async () => {
        await feedQuery.refetch();
    }, [feedQuery]);

    const handleVideoPress = useCallback(
        (video: any) => {
            onVideoPress?.(video as VideoCardData);
        },
        [onVideoPress]
    );

    const isLoading = feedQuery.isLoading || nichesQuery.isLoading;
    const isFetchingNextPage = feedQuery.isFetchingNextPage;

    // Helper for niche icons (mock icons for UX)
    const getNicheIcon = (name: string) => {
        if (name === 'Construction') return '🏗';
        if (name === 'Roofing') return '🏠';
        if (name === 'Large Format Printing') return '🖼';
        if (name === 'Breakdancing') return '💃';
        if (name === 'Skateboarding') return '🛹';
        if (name === 'Digital Music Production') return '🎹';
        if (name === 'Synagogue of Satan') return '📖';
        return '📺';
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#0f0f13" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.brandName}>NicheStream</Text>

                        {/* Niche Selector "Dropdown" (Horizontal Scroll for now, can be modalized) */}
                        <FlatList
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            data={niches}
                            keyExtractor={(item) => item.id}
                            style={{ marginTop: 8 }}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    onPress={() => setSelectedNicheId(item.id)}
                                    style={{
                                        marginRight: 10,
                                        opacity: selectedNicheId === item.id ? 1 : 0.5,
                                        borderBottomWidth: selectedNicheId === item.id ? 2 : 0,
                                        borderBottomColor: '#22c55e',
                                        paddingBottom: 2
                                    }}
                                >
                                    <Text style={{
                                        color: selectedNicheId === item.id ? '#22c55e' : '#888',
                                        fontSize: 14,
                                        fontWeight: '600'
                                    }}>
                                        {getNicheIcon(item.name)} {item.name}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                    <View style={styles.headerBadge}>
                        <Text style={styles.headerBadgeText}>{videos.length} videos</Text>
                    </View>
                </View>

                {/* Search bar */}
                <View style={styles.searchContainer}>
                    <Text style={styles.searchIcon}>🔍</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search across all platforms..."
                        placeholderTextColor="#555"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            {/* Platform filter chips */}
            <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={PLATFORM_FILTERS}
                keyExtractor={(item) => item.key}
                contentContainerStyle={styles.filterContainer}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={[
                            styles.filterChip,
                            activePlatform === item.key && styles.filterChipActive,
                        ]}
                        onPress={() => setActivePlatform(item.key)}
                    >
                        <Text
                            style={[
                                styles.filterChipText,
                                activePlatform === item.key && styles.filterChipTextActive,
                            ]}
                        >
                            {item.label}
                        </Text>
                    </TouchableOpacity>
                )}
            />

            {/* Video feed */}
            <FlatList
                data={videos as VideoCardData[]}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <VideoCard video={item} onPress={handleVideoPress} />
                )}
                contentContainerStyle={styles.feedContainer}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={feedQuery.isRefetching}
                        onRefresh={handleRefresh}
                        tintColor="#22c55e"
                        colors={['#22c55e']}
                    />
                }
                onEndReached={() => {
                    if (feedQuery.hasNextPage && !isFetchingNextPage) {
                        feedQuery.fetchNextPage();
                    }
                }}
                onEndReachedThreshold={0.5}
                ListFooterComponent={() => (
                    isFetchingNextPage ? (
                        <View style={{ paddingVertical: 20 }}>
                            <ActivityIndicator color="#22c55e" />
                        </View>
                    ) : null
                )}
                ListEmptyComponent={
                    isLoading ? (
                        <View style={styles.emptyState}>
                            <ActivityIndicator size="large" color="#22c55e" />
                            <Text style={[styles.emptyText, { marginTop: 12 }]}>Syncing indexed content...</Text>
                        </View>
                    ) : (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyIcon}>📭</Text>
                            <Text style={styles.emptyText}>No videos found</Text>
                            <Text style={styles.emptySubtext}>
                                Try adjusting your filters or search query
                            </Text>
                        </View>
                    )
                }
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
        paddingTop: 8,
        paddingBottom: 12,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    brandName: {
        fontSize: 28,
        fontWeight: '800',
        color: '#fff',
        letterSpacing: -0.5,
    },
    nicheName: {
        fontSize: 14,
        color: '#22c55e',
        fontWeight: '600',
        marginTop: 2,
    },
    headerBadge: {
        backgroundColor: '#24243a',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginTop: 4,
    },
    headerBadgeText: {
        color: '#888',
        fontSize: 12,
        fontWeight: '500',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1a1a24',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 42,
    },
    searchIcon: {
        fontSize: 14,
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        color: '#f0f0f0',
        fontSize: 14,
    },
    filterContainer: {
        paddingHorizontal: 12,
        paddingBottom: 12,
        gap: 8,
    },
    filterChip: {
        backgroundColor: '#1a1a24',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    filterChipActive: {
        backgroundColor: 'rgba(34, 197, 94, 0.15)',
        borderColor: '#22c55e',
    },
    filterChipText: {
        color: '#888',
        fontSize: 12,
        fontWeight: '600',
    },
    filterChipTextActive: {
        color: '#22c55e',
    },
    feedContainer: {
        paddingTop: 4,
        paddingBottom: 24,
    },
    emptyState: {
        alignItems: 'center',
        paddingTop: 80,
    },
    emptyIcon: {
        fontSize: 48,
        marginBottom: 12,
    },
    emptyText: {
        color: '#f0f0f0',
        fontSize: 18,
        fontWeight: '600',
    },
    emptySubtext: {
        color: '#666',
        fontSize: 13,
        marginTop: 4,
    },
});
