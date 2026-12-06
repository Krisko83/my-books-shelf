import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { toast } from 'react-native-toastify-expo';
import * as Haptics from 'expo-haptics';

import { bookApi } from '../api/index.js';
import { useAuthContext } from '../contexts/auth/AuthContext.js';


export default function useDeleteEdit() {
    const [loading, setLoading] = useState(false);
    const { t } = useTranslation();
    const navigation = useNavigation();
    const { user } = useAuthContext()


    const deleteHandler = async (bookId, filterBooks) => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)

        Alert.alert(
            `${t('confirmation')}`,
            `${t('areYouSureYouWantToDeleteThisBook')}?`,
            [
                {
                    text: `${t('cancel')}`,
                    style: 'cancel',
                    onPress: async () => {
                        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                    }
                },
                {
                    text: `${t('yes')}`,
                    style: 'destructive',
                    onPress: async () => {
                        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                        try {
                            setLoading(true);

                            await bookApi.deleteBook(bookId, user.id)
                            toast.success(`${t('theBookWasDeletedSuccesfully')}!`)

                            if (filterBooks) {
                                filterBooks(bookId)
                            } else {
                                navigation.goBack();
                            }

                        } catch (err) {
                            toast.error(err.message)
                        } finally {
                            setLoading(false)
                        }
                    },
                },
            ]
        );

    };

    const editHandler = async (bookId) => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
        navigation.navigate('AddEdit', { bookId, inputPath: 'Edit' })
    }

    return { deleteHandler, editHandler, loading, setLoading }
}