import { Pressable, StyleSheet, Text, TouchableOpacity } from "react-native"; 
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";

import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import BookItem from "./BookItem.jsx";
import useDeleteEdit from "../hooks/useDeleteEdit.js";
import { useUserSettingsContext } from "../contexts/user/UserSettingsContext.js";
 

export default function SwipeableBook({ item, pressHandler, inputPath , filterBooks }) {
    const { colors } = useUserSettingsContext()
    const { t } = useTranslation();
    const bookId = item.id;
    const { editHandler, deleteHandler } = useDeleteEdit()

 

    const renderRightActions = (progress) => {
        const animatedStyle = useAnimatedStyle(() => ({
            transform: [{ scale: progress.value }],
        }))

        return (
            <Animated.View style={[styles.screen, animatedStyle]}>

                <TouchableOpacity activeOpacity={0.8} style={[styles.button, { backgroundColor: colors.primary }]} onPress={() => editHandler(bookId)} >
                    <Ionicons name="create-sharp" size={20} color={colors.buttonText} style={{ alignSelf: 'center' }} />
                    <Text style={[styles.buttonText, { color: colors.buttonText }]}>{t('edit')}</Text>
                </TouchableOpacity>

                <TouchableOpacity activeOpacity={0.8} style={[styles.button, { backgroundColor: colors.redText }]} onPress={() => deleteHandler(bookId, filterBooks)}>
                    <Ionicons name="trash-outline" size={20} color={colors.buttonText} style={{ alignSelf: 'center' }} />
                    <Text style={[styles.buttonText, { color: colors.buttonText }]}>{t('delete')}</Text>
                </TouchableOpacity>

            </Animated.View>
        )
    }

    return (

        <Swipeable renderRightActions={renderRightActions} overshootRight={false} >

            <Pressable onPress={() => pressHandler(bookId)} >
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
        justifyContent: 'center',
        gap: 10
    },
    buttonText: {
        fontSize: 15,
        fontWeight: '700',
        textAlign: 'center',
        fontWeight: '700'
    },
    screen: {
        flexDirection: 'column',
        gap: 10,
        marginLeft: 10
    }
})