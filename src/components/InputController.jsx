import { Controller } from "react-hook-form";
import { StyleSheet, TextInput } from "react-native";
import { UserSettingsContext } from "../contexts/auth/UserSettingsContext.js";
import { use } from "react";
// import { colors } from "../../theme.js";

export default function InputController({
    control,
    name,
    rules,
    placeholder,
    handleSubmit,
    capitalize = 'sentences',
    keyboardType = 'default',
    returnKeyType = "next",
    ref
}) {

    const { colors } = use(UserSettingsContext);
    
    return (
        <Controller
            name={name}
            control={control}
            rules={rules}
            render={({ field: { onBlur, onChange, value } }) => (
                <TextInput
                    ref={ref}
                    style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
                    placeholder={placeholder}
                    placeholderTextColor={colors.muted}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    submitBehavior="submit"
                    onSubmitEditing={handleSubmit}
                    keyboardType={keyboardType}
                    autoCapitalize={capitalize}
                    returnKeyType={returnKeyType}
                />
            )}
        />
    );
}


const styles = StyleSheet.create({
    input: {
        minHeight: 50,
        borderWidth: 1,
        borderRadius: 13,
        paddingHorizontal: 15,
        fontSize: 14,
        marginBottom: 17,
    },


});