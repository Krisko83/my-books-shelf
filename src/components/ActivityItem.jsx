import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
// import { colors } from "../../theme.js";
import { UserSettingsContext } from "../contexts/auth/UserSettingsContext.js";
import { use } from "react";

export default function ActivityItem({
    action = 'Loading...'
}) {
const { colors } = use(UserSettingsContext);

    return (
        <View style={[styles.activityIndicator, { backgroundColor: colors.background }]}>
            <ActivityIndicator size='Large' color={colors.spinner} />
            <Text>{action}</Text>
        </View>
    );
}


const styles = StyleSheet.create({
    activityIndicator: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center', 
    }
})