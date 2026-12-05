import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useUserSettingsContext } from "../contexts/user/UserSettingsContext.js";


export default function ActivityItem({
    action = 'Loading...'
}) {
    const { colors } = useUserSettingsContext();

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