import { StyleSheet, Text, View } from "react-native";
import { use } from "react";
import { useTranslation } from "react-i18next";
import Constants from 'expo-constants';

import { UserSettingsContext } from "../contexts/auth/UserSettingsContext.js";
import Header from "../components/Header.jsx";


export default function AboutAppScreen() {
    const { colors } = use(UserSettingsContext)
    const { t } = useTranslation();
    const appVersion = Constants.expoConfig.version;


    return (
        <>
            <Header screenName={t('aboutApp')} />
            <View style={{ backgroundColor: colors.background, height: '100%' }}>

                <View style={styles.item}>
                    <Text style={styles.logo}>&#128214;</Text>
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
    }
})