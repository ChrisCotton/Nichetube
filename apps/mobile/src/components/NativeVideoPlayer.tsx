/**
 * NativeVideoPlayer — Direct playback for cleanStreamUrl videos.
 *
 * Uses expo-av's Video component to play direct .mp4/.m3u8 URLs
 * without any ads or web wrapper. This is the preferred player
 * when cleanStreamUrl is available.
 */

import React, { useRef, useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Dimensions } from 'react-native';
import { Video, ResizeMode, type AVPlaybackStatus } from 'expo-av';

interface NativeVideoPlayerProps {
    uri: string;
    title?: string;
    style?: object;
}

export default function NativeVideoPlayer({ uri, title, style }: NativeVideoPlayerProps) {
    const videoRef = useRef<Video>(null);
    const [status, setStatus] = useState<AVPlaybackStatus | null>(null);
    const [error, setError] = useState<string | null>(null);

    const isPlaying = status?.isLoaded && status.isPlaying;

    const togglePlayback = async () => {
        if (!videoRef.current) return;
        if (isPlaying) {
            await videoRef.current.pauseAsync();
        } else {
            await videoRef.current.playAsync();
        }
    };

    if (error) {
        return (
            <View style={[styles.container, styles.errorContainer, style]}>
                <Text style={styles.errorIcon}>⚠️</Text>
                <Text style={styles.errorText}>Failed to load video</Text>
                <Text style={styles.errorDetail}>{error}</Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, style]}>
            <Video
                ref={videoRef}
                source={{ uri }}
                style={styles.video}
                resizeMode={ResizeMode.CONTAIN}
                shouldPlay={false}
                useNativeControls
                isLooping={false}
                onPlaybackStatusUpdate={setStatus}
                onError={(err) => setError(String(err))}
            />
            {title && (
                <View style={styles.titleBar}>
                    <Text style={styles.titleText} numberOfLines={2}>
                        {title}
                    </Text>
                </View>
            )}
        </View>
    );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
    container: {
        width: '100%',
        aspectRatio: 16 / 9,
        backgroundColor: '#000',
        borderRadius: 12,
        overflow: 'hidden',
    },
    video: {
        width: '100%',
        height: '100%',
    },
    titleBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
    },
    titleText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '500',
    },
    errorContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1a1a24',
    },
    errorIcon: {
        fontSize: 32,
        marginBottom: 8,
    },
    errorText: {
        color: '#ef4444',
        fontSize: 14,
        fontWeight: '600',
    },
    errorDetail: {
        color: '#888',
        fontSize: 11,
        marginTop: 4,
        textAlign: 'center',
        paddingHorizontal: 20,
    },
});
