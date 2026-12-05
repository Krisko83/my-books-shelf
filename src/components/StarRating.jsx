import { Pressable, StyleSheet, View } from "react-native"
import { Ionicons } from "@expo/vector-icons";
import { UserSettingsContext } from "../contexts/auth/UserSettingsContext.js";
import { use } from "react";

import * as Haptics from 'expo-haptics';


export default function StarRating({
    onChange,
    rating

}) {

    const stars = [1, 2, 3, 4, 5];
    const { colors } = use(UserSettingsContext);

    return (
        <View style={[styles.screen, { color: colors.gold }]}>
            {stars.map(star => (
                <Pressable
                    key={star}
                    onPress={async () => {
                        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                        onChange(star)
                    }}
                >
                    <Ionicons
                        name={star <= rating ? 'star' : 'star-outline'}
                        size={32}
                        color={colors.gold}
                    />
                </Pressable>
            ))}

        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        fontSize: 29,
        marginBottom: 22,
        flexDirection: 'row',
        gap: 20
    }
}
)