import { createStackNavigator } from "@react-navigation/stack";

import TabsNavigator from "./TabsNavigator.jsx";
import SettingsScreen from "../screens/SettingsScreen.jsx";
import BookDetailsScreen from "../screens/BookDetailsScreen.jsx";
import MyBookScreen from "../screens/MyBookScreen.jsx"; 
import EditProfileScreen from "../screens/EditProfileScreen.jsx";
import AboutAppScreen from "../screens/AboutAppScreen.jsx";
import OtherUserBookScreen from "../screens/OtherUserBookScreen.jsx";
import MyFavoritesScreen from "../screens/MyFavoritesScreen.jsx";
import AddEditBookScreen from "../screens/AddEditBookScreen.jsx";

const Stack = createStackNavigator()

export default function MainNavigator() {

    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>

            <Stack.Screen name="MainHome" component={TabsNavigator} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="Details" component={BookDetailsScreen} />
            <Stack.Screen name="MainMyBooks" component={MyBookScreen} options={{ title: 'My Library' }} />
            <Stack.Screen name='AddEdit' component={AddEditBookScreen} options={{ title: 'Edit Book' }} />
            <Stack.Screen name='EditProfile' component={EditProfileScreen} options={{ title: 'Edit Profile' }} />
            <Stack.Screen name='AboutApp' component={AboutAppScreen} />
            <Stack.Screen name="UsersBooks" component={OtherUserBookScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Favorites" component={MyFavoritesScreen} />

        </Stack.Navigator>
    );
}