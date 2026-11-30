import MainNavigator from "./MainNavigator.jsx";
import { use } from "react";
import { AuthContext } from "../contexts/auth/AuthContext.js";
import AuthNavigator from "./AuthNavigator.jsx";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "react-native"; 

export default function RootNavigator() {
    const { isAuthenticated } = use(AuthContext); 

    return (
        <>
            <StatusBar barStyle='light-content' />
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