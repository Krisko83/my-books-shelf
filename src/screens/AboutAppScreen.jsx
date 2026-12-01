import { StyleSheet, Text, View } from "react-native";
import Header from "../components/Header.jsx";
import { use } from "react";
import { UserSettingsContext } from "../contexts/auth/UserSettingsContext.js";
import { useTranslation } from "react-i18next";


export default function AboutAppScreen() {
    const { colors } = use(UserSettingsContext)
    const { t } = useTranslation();

    return (
        <>
            <Header screenName={t('aboutApp')} />
            <View style={{ backgroundColor: colors.background, height: '100%' }}>

                <View style={styles.item}>
                    <Text style={styles.logo}>&#128214;</Text>
                </View>
                <View style={styles.item}>
                    <Text style={{ color: colors.text }}>App version: 1.0.0</Text>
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