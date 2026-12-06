import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next"; 
import * as Haptics from 'expo-haptics'; 

import HomeNavigator from "./HomeNavigator.jsx";
import ProfileNavigator from "./ProfileNavigator.jsx";
import AddEditNavigator from "./AddEditNavigator.jsx";
import LibraryNavigator from "./LibraryNavigator.jsx";
import UsersBooksNavigator from "./UsersBooksNavigator.jsx"; 
import { useUserSettingsContext } from "../contexts/user/UserSettingsContext.js";

const Tab = createBottomTabNavigator();

export default function TabsNavigator() {
    const { t } = useTranslation();
    const { colors} = useUserSettingsContext()

    return (
        <Tab.Navigator screenListeners={{
            tabPress: () => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
            }
        }} screenOptions={{
            tabBarStyle: {
                backgroundColor: colors.background,
                borderTopColor: colors.border,
            },
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.muted,
            headerStyle: {
                backgroundColor: colors.surface,
            },
            headerTintColor: colors.text,
        }}>
            <Tab.Screen
                name="HomeTab"
                component={HomeNavigator}
                options={{
                    headerBackVisible: false, title: `${t('home')}`, headerShown: false, tabBarIcon: () => <Ionicons name="home" size={24} style={{color: colors.muted}}/>
                }}
            />
            <Tab.Screen
                name="LibraryTab"
                component={LibraryNavigator}
                options={{
                    title: `${t('library')}`, headerShown: false, tabBarIcon: () => <Ionicons name="book-sharp" size={24} style={{color: colors.muted}} />
                }}
            />
            <Tab.Screen
                name="AddTab"
                component={AddEditNavigator}
                options={{
                    title: `${t('addBook')}`, headerShown: false, tabBarIcon: () => <Ionicons name="add" size={24} style={{color: colors.muted}} />
                }}
            />
            <Tab.Screen
                name="FindBooksTab"
                component={UsersBooksNavigator}
                options={{
                    title: `${t('findBook')}`, headerShown: false, tabBarIcon: () => <Ionicons name="book-outline" size={24} style={{color: colors.muted}} />
                }}
            />
            <Tab.Screen
                name="ProfileTab"
                component={ProfileNavigator}
                options={{
                    title: `${t('profile')}`, headerShown: false, tabBarIcon: () => <Ionicons name="person-sharp" size={24} style={{color: colors.muted}}/>
                }}
            />
        </Tab.Navigator>
    );
}
