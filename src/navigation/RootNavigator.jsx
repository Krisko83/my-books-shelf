import MainNavigator from "./MainNavigator.jsx";
import { use } from "react";
import { AuthContext } from "../contexts/auth/AuthContext.js";
import AuthNavigator from "./AuthNavigator.jsx";
import { NavigationContainer } from "@react-navigation/native";
import { ToastProvider } from "react-native-toastify-expo";

export default function RootNavigator() {
    const { isAuthenticated } = use(AuthContext);

    return (
        <>
            <NavigationContainer>
                <ToastProvider>

                    {isAuthenticated
                        ?
                        <MainNavigator />
                        :
                        <AuthNavigator />
                    }
                    
                </ToastProvider>
            </NavigationContainer>
        </>
    )

}