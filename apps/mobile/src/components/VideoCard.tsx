/**
 * VideoCard — Feed item card component.
 *
 * Displays thumbnail, platform badge, title, channel, duration,
 * and time-ago in a dark-mode card style.
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import {
    PLATFORM_CONFIG,
    type PlatformKey,
    formatDuration,
    formatRelativeTime,
} from '../utils/constants';
import { Ionicons } from '@expo/vector-icons';
import { useLibraryStore } from '../store/libraryStore';
import * as Haptics from 'expo-haptics';

export interface VideoCardData {
    id: string;
    title: string;
    thumbnailUrl: string | null;
    videoUrl: string;
    cleanStreamUrl: string | null;
    platform: PlatformKey;
    duration: number | null;
    publishedAt: string;
    channel?: { name: string; avatarUrl: string | null } | null;
}

interface VideoCardProps {
    video: VideoCardData;
    onPress: (video: VideoCardData) => void;
}

export default function VideoCard({ video, onPress }: VideoCardProps) {
    const platform = PLATFORM_CONFIG[video.platform];
    const duration = formatDuration(video.duration);
    const timeAgo = formatRelativeTime(video.publishedAt);

    // Store integration
    const isSaved = useLibraryStore((state) => state.isSaved(video.id));
    const saveVideo = useLibraryStore((state) => state.saveVideo);
    const removeVideo = useLibraryStore((state) => state.removeVideo);

    const handleToggleSave = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        if (isSaved) {
            removeVideo(video.id);
        } else {
            saveVideo(video);
        }
    };

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={() => onPress(video)}
            activeOpacity={0.85}
        >
            {/* Thumbnail */}
            <View style={styles.thumbnailContainer}>
                {video.thumbnailUrl ? (
                    <Image
                        source={video.thumbnailUrl}
                        style={styles.thumbnail}
                        contentFit="cover"
                        transition={500}
                    />
                ) : (
                    <View style={[styles.thumbnail, styles.placeholderThumb]}>
                        <Text style={styles.placeholderIcon}>🎬</Text>
                    </View>
                )}

                {/* Duration badge */}
                {duration ? (
                    <View style={styles.durationBadge}>
                        <Text style={styles.durationText}>{duration}</Text>
                    </View>
                ) : null}

                {/* Clean stream indicator */}
                {video.cleanStreamUrl && (
                    <View style={styles.adFreeBadge}>
                        <Text style={styles.adFreeText}>AD-FREE</Text>
                    </View>
                )}

                {/* Benchmark/Save Button */}
                <TouchableOpacity
                    style={styles.saveButton}
                    onPress={handleToggleSave}
                    activeOpacity={0.7}
                >
                    <Ionicons
                        name={isSaved ? "bookmark" : "bookmark-outline"}
                        size={20}
                        color="#fff"
                    />
                </TouchableOpacity>
            </View>

            {/* Info */}
            <View style={styles.info}>
                {/* Platform badge */}
                <View style={[styles.platformBadge, { backgroundColor: platform.bgColor }]}>
                    <Text style={styles.platformIcon}>{platform.icon}</Text>
                    <Text style={[styles.platformName, { color: platform.color }]}>
                        {platform.name}
                    </Text>
                </View>

                {/* Title */}
                <Text style={styles.title} numberOfLines={2}>
                    {video.title}
                </Text>

                {/* Channel + time */}
                <View style={styles.meta}>
                    {video.channel?.name && (
                        <Text style={styles.channelName} numberOfLines={1}>
                            {video.channel.name}
                        </Text>
                    )}
                    <Text style={styles.timeAgo}>{timeAgo}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#1a1a24',
        borderRadius: 16,
        marginHorizontal: 16,
        marginBottom: 16,
        overflow: 'hidden',
        // Subtle shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    thumbnailContainer: {
        position: 'relative',
        width: '100%',
        aspectRatio: 16 / 9,
    },
    thumbnail: {
        width: '100%',
        height: '100%',
    },
    placeholderThumb: {
        backgroundColor: '#24243a',
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderIcon: {
        fontSize: 40,
    },
    durationBadge: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    durationText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '600',
        fontVariant: ['tabular-nums'],
    },
    adFreeBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: 'rgba(34, 197, 94, 0.9)',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    adFreeText: {
        color: '#fff',
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 1,
    },
    saveButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: 'rgba(0,0,0,0.6)',
        borderRadius: 20,
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
    },
    info: {
        padding: 12,
    },
    platformBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
        marginBottom: 8,
    },
    platformIcon: {
        fontSize: 10,
        marginRight: 4,
    },
    platformName: {
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    title: {
        color: '#f0f0f0',
        fontSize: 15,
        fontWeight: '600',
        lineHeight: 20,
        marginBottom: 6,
    },
    meta: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    channelName: {
        color: '#888',
        fontSize: 12,
        flex: 1,
        marginRight: 8,
    },
    timeAgo: {
        color: '#666',
        fontSize: 11,
    },
});
