
import { View, Text, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { use } from 'react';
import { UserSettingsContext } from '../contexts/auth/UserSettingsContext.js';

export default function WelcomeBanner() {
    const { colors} = use(UserSettingsContext)
    return (
        <View style={styles.container}>

            <Image
                source={require('../assets/books-banner.png')}
                style={styles.backgroundImage}
                resizeMode="cover"
            />


            <View style={styles.overlay} />


            <View style={styles.content}>

                <View style={styles.header}>
                    <Text style={{ fontSize: 80, color: colors.primary }}>&#128214;</Text>
                    <Text style={styles.appName}>My BookShelf</Text>
                </View>

                <View style={styles.textContainer}>
                    <Text style={styles.title}>
                        Every book has a story.
                    </Text>

                    <Text style={styles.description}>
                        Discover, organize and keep track of the books
                        you love. Your reading journey starts here!
                    </Text>
                </View>

            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        height: 300,
        borderRadius: 18,
        overflow: 'hidden',
        marginBottom: 25,
        position: 'relative',
    },
    backgroundImage: {
        width: '100%',
        height: '100%',
    },
    overlay: {
        backgroundColor: 'rgba(35, 20, 75, 0.65)',
    },
    content: {
        flex: 1,
        padding: 18,
        justifyContent: 'space-between',
        position: 'absolute'
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    appName: {
        color: '#FFFFFF',
        fontSize: 30,
        marginBottom: 10
        // fontWeight: '800',
    },
    textContainer: {
        gap: 7,
    },
    title: {
        color: '#FFFFFF',
        fontSize: 25,
        marginBottom: 50
        // fontWeight: '800',
    },
    description: {
        color: '#F0ECFA',
        fontSize: 15,
        lineHeight: 19,
        maxWidth: '95%',
    },
});
