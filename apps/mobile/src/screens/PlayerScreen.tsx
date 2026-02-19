/**
 * PlayerScreen — Video playback screen.
 *
 * Routes to either:
 *   - NativeVideoPlayer (when cleanStreamUrl is available → ad-free .mp4)
 *   - AdBlockWebView (when only videoUrl is available → web-based with ad blocking)
 */

import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
} from 'react-native';
import AdBlockWebView from '../components/AdBlockWebView';
import NativeVideoPlayer from '../components/NativeVideoPlayer';
import { PLATFORM_CONFIG, type PlatformKey, formatDuration, formatRelativeTime } from '../utils/constants';

interface VideoData {
    id: string;
    title: string;
    description?: string | null;
    videoUrl: string;
    cleanStreamUrl?: string | null;
    platform: PlatformKey;
    duration?: number | null;
    publishedAt: string;
    channel?: { name: string } | null;
}

interface PlayerScreenProps {
    video: VideoData;
    onBack: () => void;
}

export default function PlayerScreen({ video, onBack }: PlayerScreenProps) {
    const platform = PLATFORM_CONFIG[video.platform];
    const useNativePlayer = !!video.cleanStreamUrl;

    return (
        <SafeAreaView style={styles.container}>
            {/* Back button */}
            <TouchableOpacity style={styles.backButton} onPress={onBack}>
                <Text style={styles.backIcon}>←</Text>
                <Text style={styles.backText}>Back to Feed</Text>
            </TouchableOpacity>

            {/* Player */}
            <View style={styles.playerContainer}>
                {useNativePlayer ? (
                    <NativeVideoPlayer
                        uri={video.cleanStreamUrl!}
                        title={video.title}
                    />
                ) : (
                    <AdBlockWebView url={video.videoUrl} />
                )}

                {/* Player mode indicator */}
                <View style={styles.playerModeBadge}>
                    <View
                        style={[
                            styles.playerModeDot,
                            { backgroundColor: useNativePlayer ? '#22c55e' : '#f59e0b' },
                        ]}
                    />
                    <Text style={styles.playerModeText}>
                        {useNativePlayer ? 'Native Player (Ad-Free)' : 'WebView (Ad-Shield Active)'}
                    </Text>
                </View>
            </View>

            {/* Video info */}
            <ScrollView style={styles.infoContainer} showsVerticalScrollIndicator={false}>
                <Text style={styles.title}>{video.title}</Text>

                <View style={styles.metaRow}>
                    <View style={[styles.platformBadge, { backgroundColor: platform.bgColor }]}>
                        <Text style={styles.platformIcon}>{platform.icon}</Text>
                        <Text style={[styles.platformName, { color: platform.color }]}>
                            {platform.name}
                        </Text>
                    </View>
                    {video.duration && (
                        <Text style={styles.metaText}>{formatDuration(video.duration)}</Text>
                    )}
                    <Text style={styles.metaText}>{formatRelativeTime(video.publishedAt)}</Text>
                </View>

                {video.channel?.name && (
                    <View style={styles.channelRow}>
                        <View style={styles.channelAvatar}>
                            <Text style={styles.channelInitial}>
                                {video.channel.name.charAt(0).toUpperCase()}
                            </Text>
                        </View>
                        <Text style={styles.channelName}>{video.channel.name}</Text>
                    </View>
                )}

                {video.description && (
                    <View style={styles.descriptionContainer}>
                        <Text style={styles.descriptionLabel}>Description</Text>
                        <Text style={styles.description}>{video.description}</Text>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0f13',
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    backIcon: {
        color: '#22c55e',
        fontSize: 20,
        marginRight: 6,
    },
    backText: {
        color: '#22c55e',
        fontSize: 14,
        fontWeight: '600',
    },
    playerContainer: {
        width: '100%',
        aspectRatio: 16 / 9,
    },
    playerModeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#1a1a24',
    },
    playerModeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    },
    playerModeText: {
        color: '#888',
        fontSize: 11,
        fontWeight: '500',
    },
    infoContainer: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    title: {
        color: '#f0f0f0',
        fontSize: 18,
        fontWeight: '700',
        lineHeight: 24,
        marginBottom: 12,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    platformBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
    },
    platformIcon: {
        fontSize: 10,
        marginRight: 4,
    },
    platformName: {
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    metaText: {
        color: '#666',
        fontSize: 12,
    },
    channelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#24243a',
        marginBottom: 16,
    },
    channelAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#24243a',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    channelInitial: {
        color: '#22c55e',
        fontSize: 16,
        fontWeight: '700',
    },
    channelName: {
        color: '#f0f0f0',
        fontSize: 14,
        fontWeight: '600',
    },
    descriptionContainer: {
        borderTopWidth: 1,
        borderTopColor: '#24243a',
        paddingTop: 16,
        paddingBottom: 40,
    },
    descriptionLabel: {
        color: '#888',
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 8,
    },
    description: {
        color: '#aaa',
        fontSize: 13,
        lineHeight: 20,
    },
});
