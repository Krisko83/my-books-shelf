import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { use } from "react";
import { UserSettingsContext } from "../contexts/auth/UserSettingsContext.js";


export default function ProfileButton({
    icon,
    name,
    onPress,
    noBorder
}) {

    const { colors } = use(UserSettingsContext);


    return (
        <TouchableOpacity activeOpacity={0.8} style={[styles.button, { borderBottomWidth: noBorder ? 0 : 1, borderBottomColor: colors.border }]} onPress={onPress} >
            <Text style={[styles.icon, { color: colors.primary }]}>{icon}</Text>
            <Text style={[styles.text, { color: colors.text }]}>{name}</Text>
            <Text style={[styles.arrow, { color: colors.muted }]}>›</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        minHeight: 55,
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1
    },
    icon: {
        fontSize: 19,
        width: 36,
    },
    text: {
        fontSize: 14,
        fontWeight: '600',
        flex: 1
    },
    arrow: {
        fontSize: 22,
    }
})