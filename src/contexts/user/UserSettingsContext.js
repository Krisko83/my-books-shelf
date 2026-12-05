import { createContext, use } from "react";

export const UserSettingsContext = createContext({
    saveSettings() { },
    loadSettings() { },
    settings: {
        'language': 'en',
        'darkMode': false, 
    },
    colors: {},
    isDarkMode: false
})


export const useUserSettingsContext = () => {
    const context = use(UserSettingsContext);

    if (!context) {
        throw new Error('useUserSettingsContext must be used within a UserSettingsProvider!')
    }

    return context;
};