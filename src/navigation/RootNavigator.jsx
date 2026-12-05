import { NavigationContainer } from "@react-navigation/native";
import { ToastProvider } from "react-native-toastify-expo";

import MainNavigator from "./MainNavigator.jsx";
import AuthNavigator from "./AuthNavigator.jsx";
import { useAuthContext } from "../contexts/auth/AuthContext.js";


export default function RootNavigator() {
    const { isAuthenticated } = useAuthContext();

    return (
        <>
            <ToastProvider>
                <NavigationContainer>

                    {isAuthenticated
                        ? <MainNavigator />
                        : <AuthNavigator />
                    }

                </NavigationContainer>
            </ToastProvider>
        </>
    )

}   