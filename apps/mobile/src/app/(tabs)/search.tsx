import { View, Text, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

export default function SearchScreen() {
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="light" />
            <Text style={styles.title}>Search</Text>
            <View style={styles.searchBox}>
                <Text style={styles.icon}>🔍</Text>
                <TextInput
                    placeholder="Search videos..."
                    placeholderTextColor="#555"
                    style={styles.input}
                />
            </View>
            <View style={styles.content}>
                <Text style={styles.placeholder}>Search functionality coming soon</Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0f13',
        padding: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 16,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1a1a24',
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 48,
        marginBottom: 24,
    },
    icon: {
        fontSize: 18,
        marginRight: 10,
    },
    input: {
        flex: 1,
        color: '#fff',
        fontSize: 16,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholder: {
        color: '#666',
        fontSize: 16,
    },
});
