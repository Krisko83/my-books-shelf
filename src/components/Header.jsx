import { Alert, Image, Platform, Pressable, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../theme.js';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { bookApi } from '../api/index.js';
import { useAuthContext } from '../contexts/auth/AuthContext.js';

export default function Header({
    username,
    onLogout,
    imageUrl,
    screenName,
}) {
    const [favCount, setFavCount] = useState(0)
    const [isDisabled, setIsDisabled] = useState(false)
    const navigation = useNavigation();
    const { t } = useTranslation();
    const { user } = useAuthContext()


    useFocusEffect(
        useCallback(() => {
            const getFavCount = async () => {
                setIsDisabled(false);

                if (screenName !== 'Home') return;

                try {
                    const res = await bookApi.getFavorites(user.id)

                    setFavCount(res.length)
                } catch (err) {
                    Alert.alert(err.message)
                }
            }

            getFavCount()
        }, [])
    )


    const goBack = async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
        setIsDisabled(true)
        navigation.goBack()
    }

    const goToProfile = async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
        setIsDisabled(true)

        navigation.navigate('ProfileTab')
    }

    const goToFavorites = async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
        setIsDisabled(true)

        navigation.navigate('Favorites')
    }

    return (
        <View style={{backgroundColor: colors.background}}>
            <View style={styles.header}>
                {screenName === 'Home'
                    ?

                    <View style={styles.userRow}>
                        <Pressable onPress={() => goToProfile()} disabled={isDisabled}  >
                            <View style={styles.imageContainer}>
                                {imageUrl
                                    ?
                                    <Image source={{ uri: imageUrl || null }} style={styles.image} />
                                    :
                                    <Text style={styles.avatar}>👤</Text>
                                }
                            </View>
                        </Pressable>

                        <View style={styles.userInfo}>
                            <Text style={styles.greeting}>{t('welcomeBack')},</Text>
                            <Text style={styles.username} numberOfLines={1}>{username || 'User'}</Text>
                        </View>

                        <View style={styles.favoriteContainer}>
                            <Pressable onPress={() => goToFavorites()} disabled={isDisabled}>
                                <Text style={styles.iconContainer}><Ionicons name="heart" size={32} style={styles.icon} /></Text>
                            </Pressable>

                            {favCount > 0
                                &&
                                <View style={styles.countContainer}>
                                    <Text style={styles.counter}>{favCount}</Text>
                                </View>
                            }

                        </View>

                        <TouchableOpacity style={styles.logoutButton} activeOpacity={0.7} onPress={onLogout} disabled={isDisabled}>
                            <Text style={styles.logoutIcon}>⎋</Text>
                            <Text style={styles.logoutText}>{t('logout')}</Text>
                        </TouchableOpacity>
                    </View>

                    :
                    <View style={styles.backArrowContainer}>

                        {screenName !== 'Welcome'
                            &&
                            <Pressable onPress={() => goBack()} disabled={isDisabled}>
                                <Text style={styles.backArrow}>↩</Text>
                            </Pressable>
                        }

                        <Text style={styles.sceenName}>{screenName}</Text>

                    </View>
                }
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        backgroundColor: colors.primary,
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 60,
        paddingBottom: 24,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        minHeight: 140,
    },
    userRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        alignItems: 'center',
    },
    avatar: {
        fontSize: 30,
        textAlign: 'center',
        alignContent: 'center',
        marginTop: 8
    },
    userInfo: {
        flex: 1,
        gap: 25,
    },
    greeting: {
        fontSize: 13,
        color: 'white',
    },
    username: {
        fontSize: 12,
        fontWeight: '700',
        color: 'white',

    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.75)',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 20,
        marginLeft: 8,
        alignSelf: 'flex-start'
    },
    logoutIcon: {
        fontSize: 11,
        color: colors.white,
        marginRight: 4,
    },
    logoutText: {
        fontSize: 11,
        fontWeight: '600',
        color: colors.white,
    },
    imageContainer: {
        width: 60,
        height: 60,
        marginRight: 14,
        borderWidth: 1,
        borderRadius: 100,
        borderColor: colors.primaryDark
    },
    image: {
        width: '100%',
        height: '100%',
        borderRadius: 100
    },
    countContainer: {
        position: 'absolute',
        right: -10,
        top: -8,
        backgroundColor: 'red',
        width: 22,
        height: 22,
        borderRadius: 50,
        alignItems: 'center',    
    },
    counter: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 12
    },
    backArrow: {
        color: 'white',
        fontSize: 50
    },
    backArrowContainer: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    sceenName: {
        color: 'white',
        fontSize: 22,
        paddingLeft: 15
    },
    favoriteContainer: {
        marginRight: 10,
        position: 'relative',
        alignSelf: 'flex-start',
        height: 50
    },
    iconContainer: {
        fontSize: 22,
        color: colors.text
    },
    icon: {
        color: 'white'
    }

});
