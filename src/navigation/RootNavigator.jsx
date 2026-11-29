import MainNavigator from "./MainNavigator.jsx";
import { use } from "react";
import { AuthContext } from "../contexts/auth/AuthContext.js";
import AuthNavigator from "./AuthNavigator.jsx";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "react-native";
import { UserSettingsContext } from "../contexts/auth/UserSettingsContext.js";

export default function RootNavigator() {
    const { isAuthenticated } = use(AuthContext);
    const { isDarkMode } = use(UserSettingsContext)

    return (
        <>
            <StatusBar barStyle={isDarkMode ? 'light-content': 'dark-content'} />
            <NavigationContainer>
                {isAuthenticated
                    ?
                    <MainNavigator />
                    :
                    <AuthNavigator />
                }
            </NavigationContainer>
        </>
    )

}