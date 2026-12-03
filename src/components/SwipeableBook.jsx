import { Alert, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import BookItem from "./BookItem.jsx";
import { use, useState } from "react";
import { UserSettingsContext } from "../contexts/auth/UserSettingsContext.js";
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { useTranslation } from "react-i18next";
import * as Haptics from 'expo-haptics';
import { useNavigation } from "@react-navigation/native";
import { bookApi } from "../api/index.js";

export default function SwipeableBook({ item, pressHandler, inputPath, setLoading }) {
    const { colors } = use(UserSettingsContext);
    const { t } = useTranslation();
    const bookId = item.id
    const navigation = useNavigation() 
    // const translateX = useSharedValue(0);
    // const startX = useSharedValue(0);

    // const panGesture = usePanGesture({
    //     onBegin(options) {
    //         startX.value = translateX.value
    //     },
    //     onUpdate: (options) => {
    //         translateX.value = Math.min(options.translationX, 0)
    //     },

    //     onFinalize: () => {
    //         translateX.value = withTiming( -100, { duration: 100 })
    //     }

    // })

    // const animatedStyle = useAnimatedStyle(() => ({
    //     transform: [{ translateX: translateX.value }]
    // }))

    const editHandler = async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
        navigation.navigate('AddEdit', { bookId, inputPath: 'Edit' })
    }

    const deleteHandler = async (bookId) => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)

        Alert.alert(
            `${t('confirmation')}`,
            `${t('areYouSureYouWantToDeleteThisBook')}?`,
            [
                {
                    text: `${t('cancel')}`,
                    style: 'cancel',
                    onPress: async () => {
                        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                    }
                },
                {
                    text: `${t('yes')}`,
                    style: 'destructive',
                    onPress: async () => {
                        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                        try {
                            setLoading(true);

                            await bookApi.deleteBook(bookId)

                            navigation.navigate('MainMyBooks')
                        } catch (err) {
                            Alert.alert(err.message)
                        } finally {
                            setLoading(false)
                        }
                    },
                },
            ]
        );

    };

    const renderRightActions = () => {
        return (
            <View style={{ flexDirection: 'column' }}>

                <TouchableOpacity activeOpacity={0.8} style={[styles.button, { backgroundColor: colors.primary }]} onPress={editHandler} >
                    <Text style={[styles.buttonText, { color: colors.buttonText }]}>✎  {t('edit')}</Text>
                </TouchableOpacity>

                <TouchableOpacity activeOpacity={0.8} style={[styles.button, { backgroundColor: colors.redText }]} onPress={() => deleteHandler(bookId)}>
                    <Text style={[styles.buttonText, { color: colors.buttonText, fontWeight: '700' }]}>▤  {t('delete')}</Text>
                </TouchableOpacity>

            </View>
        )
    }

    return (

        <Swipeable renderRightActions={renderRightActions}>

            <Pressable onPress={() => pressHandler(item.id)} >
                <BookItem {...item} inputPath={inputPath} />
            </Pressable>

        </Swipeable>
    );
}

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 'auto',
        marginTop: 15,
        marginBottom: 10,
        textAlign: 'center',
        elevation: 15,
        width: '85%'
    },
    button: {
        flex: 1,
        height: 40,
        borderRadius: 16,
        textAlign: 'center',
        paddingVertical: 15,
        width: 100,
        justifyContent: 'center'
    },
    buttonText: {
        fontSize: 15,
        fontWeight: '700',
        textAlign: 'center'
    },
})