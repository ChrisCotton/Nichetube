import React from 'react';
import { View, StyleSheet } from 'react-native';
import Skeleton from './Skeleton';

export default function VideoCardSkeleton() {
    return (
        <View style={styles.card}>
            {/* Thumbnail Skeleton */}
            <Skeleton width="100%" height={200} borderRadius={0} />

            <View style={styles.info}>
                {/* Platform Badge & Title */}
                <View style={styles.row}>
                    <Skeleton width={60} height={20} borderRadius={8} style={{ marginRight: 8 }} />
                    <Skeleton width="70%" height={20} />
                </View>

                {/* Second line of title */}
                <Skeleton width="90%" height={20} style={{ marginTop: 6 }} />

                {/* Meta Row */}
                <View style={[styles.row, { marginTop: 12 }]}>
                    <Skeleton width={80} height={14} />
                    <Skeleton width={60} height={14} />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#1a1a24',
        borderRadius: 16,
        marginHorizontal: 16,
        marginBottom: 16,
        overflow: 'hidden',
    },
    info: {
        padding: 12,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
});
