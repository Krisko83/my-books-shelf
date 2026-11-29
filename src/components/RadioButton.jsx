import { StyleSheet, Text, TouchableOpacity } from "react-native";
// import { colors } from "../../theme.js";
import { UserSettingsContext } from "../contexts/auth/UserSettingsContext.js";
import { use } from "react";

export default function RadioButton({ label, onPress, selected}) {
    const { colors } = use(UserSettingsContext);
    return (
        <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={[styles.btn, { backgroundColor: selected ? colors.primary : colors.softPurple, }]}>
            <Text style={[styles.btnText, { color: selected ? colors.surface : colors.muted }]}>{label}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    btn: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal:10,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center'
    },
    btnText: {
        fontSize: 10,
        fontWeight: '700'
    }
}

)