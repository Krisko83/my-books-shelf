import { useEffect, useState } from "react";
import { UserSettingsContext } from "./UserSettingsContext.js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n from "../../localization/i18n.js";
import { Alert } from "react-native";
import * as NavigationBar from 'expo-navigation-bar';
import { darkColors, lightColors } from "../../../theme.js";

export default function UserSettingsProvider({ children }) {
    const [settings, setSettings] = useState({
        language: 'en',
        darkMode: false,
        notifications: false
    })

    const [isDarkMode, setIsDarkMode] = useState(false)


    // useEffect(() => {
    //     // const updateNavigationBar = async () => {

    //          settings.darkMode ? setColors(darkColors) : setColors(lightColors);

    //         // await NavigationBar.setBackgroundColorAsync(colors2?.background);

    //         // await NavigationBar.setButtonStyleAsync(settings.darkMode ? 'light' : 'dark');
    //     // }
    //     // updateNavigationBar()
    // }, [])

    useEffect(() => {
        const loadSettings = async () => {

            try {
                const savedSettings = await AsyncStorage.getItem('appSettings');

                if (savedSettings) {
                    const data = JSON.parse(savedSettings)

                    await i18n.changeLanguage(settings.language)

                    setIsDarkMode(data.darkMode);
                    setSettings(data)
                }
            } catch (err) {

                Alert.alert(err.message)
            }
        }

        loadSettings()
    }, [])

    useEffect(() => {
        if (settings.language !== i18n.language) {
            i18n.changeLanguage(settings.language)
        }
    }, [settings.language])

    useEffect(() => {
        if (settings.darkMode !== isDarkMode) {
            setIsDarkMode(prevState => !prevState);
        }

    }, [settings.darkMode])


    const saveSettings = async (userSettings) => {
        try {
            await AsyncStorage.setItem('appSettings', JSON.stringify(userSettings))

            setSettings(userSettings)
        } catch (err) {
            Alert.alert(err.message)
        }
    }


    const contextValues = {
        saveSettings,
        settings,
        isDarkMode,
        colors: isDarkMode ? darkColors : lightColors
    }

    return (
        <UserSettingsContext.Provider value={contextValues}>
            {children}
        </UserSettingsContext.Provider>
    );
}