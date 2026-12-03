import MainNavigator from "./MainNavigator.jsx";
import { use } from "react";
import { AuthContext } from "../contexts/auth/AuthContext.js";
import AuthNavigator from "./AuthNavigator.jsx";
import { NavigationContainer } from "@react-navigation/native"; 

export default function RootNavigator() {
    const { isAuthenticated } = use(AuthContext); 

    return (
        <> 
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