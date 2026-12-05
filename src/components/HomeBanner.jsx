
import { View, Text, Image, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUserSettingsContext } from '../contexts/user/UserSettingsContext.js';


export default function WelcomeBanner() {
    const { colors } = useUserSettingsContext()
    const { t } = useTranslation();

    return (
        <View style={styles.container}>

            <Image
                source={require('../assets/banner.jpg')}
                style={styles.backgroundImage}
                resizeMode="cover"
            />

            <View style={{ backgroundColor: colors.background }} />

            <View style={styles.content}>

                <View style={styles.header}>

                    <View style={styles.bookIcon}>
                        <Image source={require('../../assets/logo.png')} style={styles.image} />
                    </View>

                    <Text style={styles.appName}>My BookShelf</Text>
                </View>

                <View style={styles.textContainer}>
                    <Text style={styles.title}>
                        {t('everyBookHasAStory')}.
                    </Text>

                    <Text style={styles.description}>
                        {t('discover,OrganizeAndKeepTrackOfTheBooks, youLove.YourReadingJourneyStartsHere')}!
                    </Text>
                </View>

            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    logo: {
        fontSize: 80
    },
    container: {
        flexGrow: 1,
        maxHeight: 365,
        borderRadius: 18,
        overflow: 'hidden',
        marginBottom: 25,
        position: 'relative'
    },
    backgroundImage: {
        width: '100%',
        height: '100%',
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
        gap: 8,
        marginBottom: 10
    },
    appName: {
        color: '#F0ECFA',
        fontSize: 30,
        fontWeight: '800'
    },
    textContainer: {
        gap: 7,
    },
    title: {
        color: '#F0ECFA',
        fontSize: 22,
        fontWeight: '700',
        marginBottom: 30
    },
    description: {
        color: '#F0ECFA',
        fontSize: 18,
        maxWidth: '100%',
        fontWeight: '700'
    },
    bookIcon: {
        width: 90,
        height: 90
    },
    image: {
        width: "100%",
        height: '100%'
    }
});
