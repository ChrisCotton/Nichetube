import React from 'react';
import { FlatList, TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';

interface Niche {
    id: string;
    name: string;
}

interface NicheSelectorProps {
    niches: Niche[];
    selectedNicheId: string | null;
    onSelectNiche: (id: string) => void;
}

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

export default function NicheSelector({ niches, selectedNicheId, onSelectNiche }: NicheSelectorProps) {
    const handlePress = (id: string) => {
        Haptics.selectionAsync();
        onSelectNiche(id);
    };

    return (
        <View style={styles.container}>
            <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={niches}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => {
                    const isSelected = selectedNicheId === item.id;
                    return (
                        <TouchableOpacity
                            onPress={() => handlePress(item.id)}
                            style={[
                                styles.pill,
                                isSelected && styles.pillActive,
                            ]}
                            activeOpacity={0.7}
                        >
                            <Text style={[styles.pillText, isSelected && styles.pillTextActive]}>
                                {getNicheIcon(item.name)} {item.name}
                            </Text>
                        </TouchableOpacity>
                    );
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#0f0f13',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#24243a',
    },
    listContent: {
        paddingHorizontal: 16,
    },
    pill: {
        backgroundColor: '#1a1a24',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 24,
        marginRight: 10,
        borderWidth: 1,
        borderColor: '#24243a',
    },
    pillActive: {
        backgroundColor: 'rgba(34, 197, 94, 0.15)',
        borderColor: '#22c55e',
    },
    pillText: {
        color: '#888',
        fontSize: 14,
        fontWeight: '600',
    },
    pillTextActive: {
        color: '#22c55e',
    },
});
