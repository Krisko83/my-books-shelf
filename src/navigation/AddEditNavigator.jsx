import { createStackNavigator } from "@react-navigation/stack"; 

import AddEditBookScreen from "../screens/AddEditBookScreen.jsx";

const Stack = createStackNavigator();

export default function AddEditNavigator() {
 
    return (
        <Stack.Navigator>
            <Stack.Screen name='Add' component={AddEditBookScreen} options={{headerShown: false}}/>
        </Stack.Navigator>
    );
}