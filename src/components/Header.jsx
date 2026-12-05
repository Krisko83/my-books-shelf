import { Image, Platform, Pressable, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { use, useCallback, useState } from 'react';
import { bookApi } from '../api/index.js';
import { useAuthContext } from '../contexts/auth/AuthContext.js';
import { UserSettingsContext } from '../contexts/auth/UserSettingsContext.js';
import { toast } from 'react-native-toastify-expo';

import * as Haptics from 'expo-haptics';


export default function Header({
    username,
    onLogout,
    imageUrl,
    screenName,
}) {

    const [favCount, setFavCount] = useState(0)
    const [isDisabled, setIsDisabled] = useState(false)
    const { t } = useTranslation();
    const { user } = useAuthContext()
    const { colors } = use(UserSettingsContext);
    const navigation = useNavigation();

    useFocusEffect(
        useCallback(() => {
            const getFavCount = async () => {
                setIsDisabled(false);

                if (screenName !== 'Home') return;

                try {
                    const res = await bookApi.getFavorites(user.id)

                    setFavCount(res.length)
                } catch (err) {
                    toast.error(err.message)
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

        <>
            <StatusBar barStyle='light-content' />
            <View style={{ backgroundColor: colors.background }}>
                <View style={[styles.header, { backgroundColor: colors.primary }]}>
                    {screenName === 'Home'
                        ?

                        <View style={styles.userRow}>
                            <Pressable onPress={() => goToProfile()} disabled={isDisabled}  >
                                <View style={[styles.imageContainer, { borderColor: colors.primaryDark }]}>
                                    {imageUrl
                                        ?
                                        <Image source={{ uri: imageUrl || null }} style={styles.image} />
                                        :
                                        <Text style={styles.avatar}>👤</Text>
                                    }
                                </View>
                            </Pressable>

                            <View style={styles.userInfo}>
                                <Text style={[styles.greeting, { color: colors.buttonText }]}>{t('welcomeBack')},</Text>
                                <Text style={[styles.username, { color: colors.buttonText }]} numberOfLines={1}>{username || 'User'}</Text>
                            </View>

                            <View style={styles.favoriteContainer}>
                                <Pressable onPress={() => goToFavorites()} disabled={isDisabled}>
                                    <Text style={[styles.iconContainer, { color: colors.text }]}><Ionicons name="heart" size={32} style={{ color: colors.heart }} /></Text>
                                </Pressable>

                                {favCount > 0
                                    &&
                                    <View style={[styles.countContainer, { backgroundColor: colors.error }]}>
                                        <Text style={[styles.counter, { color: colors.buttonText }]}>{favCount}</Text>
                                    </View>
                                }

                            </View>

                            <TouchableOpacity style={[styles.logoutButton, { backgroundColor: colors.muted }]} activeOpacity={0.7} onPress={onLogout} disabled={isDisabled}>
                                <Text style={[styles.logoutIcon, { color: colors.buttonText }]}>⎋</Text>
                                <Text style={[styles.logoutText, { color: colors.buttonText }]}>{t('logout')}</Text>
                            </TouchableOpacity>
                        </View>

                        :
                        <View style={styles.backArrowContainer}>

                            {screenName !== 'Welcome'
                                &&
                                <Pressable onPress={() => goBack()} disabled={isDisabled}>
                                    <Text style={[styles.backArrow, { color: colors.buttonText }]}>↩</Text>
                                </Pressable>
                            }

                            <Text style={[styles.screenName, { color: colors.buttonText }]}>{screenName}</Text>

                        </View>
                    }
                </View>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    header: {
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 60,
        paddingBottom: 24,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        minHeight: 160,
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
        gap: 15,
    },
    greeting: {
        fontSize: 14,
    },
    username: {
        fontSize: 14,
        fontWeight: '700',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 20,
        marginLeft: 8,
        alignSelf: 'flex-start'
    },
    logoutIcon: {
        fontSize: 11,
        marginRight: 4,
    },
    logoutText: {
        fontSize: 11,
        fontWeight: '600',
    },
    imageContainer: {
        width: 60,
        height: 60,
        marginRight: 14,
        borderWidth: 1,
        borderRadius: 100,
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
        width: 22,
        height: 22,
        borderRadius: 100,
        alignItems: 'center',
        justifyContent: 'center'
    },
    counter: {
        fontWeight: 'bold',
        fontSize: 12
    },
    backArrow: {
        fontSize: 50
    },
    backArrowContainer: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    screenName: {
        fontSize: 22,
        paddingLeft: 15,
        paddingRight: 25
    },
    favoriteContainer: {
        marginRight: 10,
        position: 'relative',
        alignSelf: 'flex-start',
        height: 50
    },
    iconContainer: {
        fontSize: 22,
    },
});
