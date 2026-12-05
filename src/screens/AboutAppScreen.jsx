import { Image, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import Constants from 'expo-constants';

import Header from "../components/Header.jsx";
import { useUserSettingsContext } from "../contexts/user/UserSettingsContext.js";


export default function AboutAppScreen() {
    const { colors } = useUserSettingsContext()
    const { t } = useTranslation();
    const appVersion = Constants.expoConfig.version;


    return (
        <>
            <Header screenName={t('aboutApp')} />
            <View style={{ backgroundColor: colors.background, height: '100%' }}>

                <View style={styles.bookIcon}>
                    <Image source={require('../../assets/logo.png')} style={styles.image} />
                </View>

                <View style={styles.item}>
                    <Text selectable style={{ color: colors.text }}>App version: {appVersion}</Text>
                </View>
            </View>

        </>
    );
}

const styles = StyleSheet.create({
    item: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 50
    },
    logo: {
        fontSize: 200,
    },
    bookIcon: {
        width: 300, 
        height: 300,
         marginHorizontal: 'auto'
    },
    image: {
        width: "100%",
        height: '100%'
    }
})