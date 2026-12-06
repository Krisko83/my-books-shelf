import { useEffect, useState } from "react";
import { toast } from "react-native-toastify-expo";
import * as SecureStore from 'expo-secure-store'; 


export default function useSecureAuth(key, initialValues) {
    const [state, setState] = useState(initialValues); 

    useEffect(() => {
        loadUser()
    }, []);


    const saveUser = async (data) => {

        const userInfo = {
            id: data.user.id,
            email: data.user.email,
            access_token: data.access_token,
            refresh_token: data.refresh_token
        };

        try {
            await SecureStore.setItemAsync(key, JSON.stringify(userInfo))

            setState(userInfo);

        } catch (error) {
           toast.error('Cannot save in storage!')
        }
    }

    const loadUser = async () => {

        try { 
            const user = await SecureStore.getItemAsync(key);

            if (user !== null) {
                return setState(JSON.parse(user))
            }

            return null
        } catch (err) {
            toast.error(err.message)
        }  
    }

    const removeUser = async () => {

        try {
            await SecureStore.deleteItemAsync(key)
            setState(null)

        } catch (error) {
            toast.error('Cannot save in storage!')
        }
    }

    return [state, saveUser, removeUser]
}


