import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';
import { bookApi } from '../api/index.js';
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { toast } from 'react-native-toastify-expo';

export default function useDeleteEdit() {
    const [loading, setLoading] = useState(false);
    const { t } = useTranslation();
    const navigation = useNavigation();

    const deleteHandler = async (bookId) => {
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

                            await bookApi.deleteBook(bookId)
                            toast.success(`${t('theBookWasDeletedSuccesfully')}!`)
                            navigation.goBack()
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

    return { deleteHandler, editHandler, loading, setLoading}
}