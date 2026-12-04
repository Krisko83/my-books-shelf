import { useEffect, useState } from "react";
import { UserSettingsContext } from "./UserSettingsContext.js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n from "../../localization/i18n.js"; 
import { darkColors, lightColors } from "../../../theme.js";
import { toast } from "react-native-toastify-expo";


export default function UserSettingsProvider({ children }) {
    const [settings, setSettings] = useState({
        language: 'en',
        darkMode: false,
        notifications: false
    })

    const [isDarkMode, setIsDarkMode] = useState(false);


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
                toast.error(err.message)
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
            toast.error(err.message)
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