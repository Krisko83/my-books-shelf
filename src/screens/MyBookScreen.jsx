import { useFocusEffect } from "@react-navigation/native";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useCallback, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "react-native-toastify-expo";
import { FlatList } from "react-native-gesture-handler";
import * as Haptics from 'expo-haptics';

import { useAuthContext } from "../contexts/auth/AuthContext.js";
import { bookApi } from "../api/index.js";
import SwipeableBook from "../components/SwipeableBook.jsx";
import Header from "../components/Header.jsx";
import RadioButton from "../components/RadioButton.jsx";
import ActivityItem from "../components/ActivityItem.jsx";
import { useUserSettingsContext } from "../contexts/user/UserSettingsContext.js";
import { Ionicons } from "@expo/vector-icons";


export default function MyBookScreen({ navigation, route }) {
    const { getValues, control, reset, setValue, handleSubmit } = useForm({
        mode: 'onBlur',
        reValidateMode: 'onChange',
        defaultValues: {
            search: '',
            sort: 'all'
        }
    });

    const [books, setBooks] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isSearched, setIsSearched] = useState(false);
    const { t } = useTranslation();
    const { user } = useAuthContext()
    const { colors } = useUserSettingsContext()
    const inputPath = route.name;


    useFocusEffect(
        useCallback(() => {
            const getMybook = async () => {
                reset()
                try {
                    setLoading(true)
                    const allBooks = await bookApi.getAllBooks(user.id)

                    setBooks(allBooks)
                } catch (err) {
                    toast.error(err.message)
                } finally {
                    setLoading(false)
                }
            }

            getMybook()
        }, [])
    )


    const pressHandler = async (bookId) => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
        navigation.navigate('Details', { bookId })
    }

    const refreshHandler = async () => {
        setRefreshing(true);
        reset();

        try {
            const data = await bookApi.getAllBooks(user.id)
            setBooks(data)
        } catch (err) {
            toast.error(err.message)
        } finally {
            setRefreshing(false)
        }
    }

    const submitSortHandler = async (data) => {
        const sortStatus = data.sort;


        if (getValues().sort === 'all') {
            return refreshHandler()
        }

        if (getValues().search !== '') {
            setValue('search', '')
        }
        try {
            setIsSearched(true)
            const data = await bookApi.sortBooks(user.id, sortStatus);

            setBooks(data)
        } catch (err) {
            toast.error(err.message)
        }

    }

    const submitSearchHandler = async (data) => {
        const searchWord = data.search;

        if (getValues().sort !== '') {
            setValue('sort', 'all')
        }
        try {
            setIsSearched(true)
            const data = await bookApi.searchBook(user.id, searchWord)

            setBooks(data)
        } catch (err) {
            toast.error(err.message)
        }

    }

    const filterBooks = (bookId) => {
        setBooks(books => books.filter(book => book.id !== bookId))
    }

    const clearHandler = (onChange) => {
        onChange('')
        refreshHandler()
    }

    return (
        <>
            <Header screenName={t('myLibrary')} />
            {loading ?
                <ActivityItem />
                :
                <View style={[styles.screen, { backgroundColor: colors.background }]} >

                    <View style={styles.searchBox} >
                        <Controller
                            control={control}
                            name='search'
                            render={({ field: { onChange, value } }) => (
                                <View style={{ position: 'relative' }}>

                                    <TextInput
                                        style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
                                        placeholder={`⌕ ${t('searchBooks')}...`}
                                        placeholderTextColor={colors.muted}
                                        onSubmitEditing={handleSubmit(submitSearchHandler)}
                                        onChangeText={onChange}
                                        value={value}
                                    />

                                    {!!value?.length &&
                                        <Pressable onPress={() => clearHandler(onChange)} style={{ position: 'absolute', top: 32, right: 5 }}>
                                            <Ionicons
                                                name="close-circle"
                                                size={22}
                                                color={colors.text}
                                            />
                                        </Pressable>
                                    }
                                </View>
                            )}
                        />


                        <Controller
                            control={control}
                            name='sort'
                            render={({ field: { onChange, value } }) => (
                                <View style={styles.radioBtnsCtn}>
                                    <RadioButton
                                        label={t('all')}
                                        selected={value === 'all'}
                                        onPress={async () => {
                                            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                                            onChange('all')
                                            submitSortHandler({ sort: 'all' })
                                        }}
                                    />

                                    <RadioButton
                                        label={t('reading')}
                                        selected={value === 'reading'}
                                        onPress={async () => {
                                            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                                            onChange('reading')
                                            submitSortHandler({ sort: 'reading' })
                                        }}
                                    />

                                    <RadioButton
                                        label={t('wantToRead')}
                                        selected={value === 'want-to-read'}
                                        onPress={async () => {
                                            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                                            onChange('want-to-read')
                                            submitSortHandler({ sort: 'want-to-read' })
                                        }}
                                    />

                                    <RadioButton
                                        label={t('read')}
                                        selected={value === 'read'}
                                        onPress={async () => {
                                            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                                            onChange('read')
                                            submitSortHandler({ sort: 'read' })
                                        }}
                                    />
                                </View>
                            )}
                        />

                    </View>

                    {books.length > 0
                        ?
                        <FlatList
                            data={books}
                            keyExtractor={(item) => item.id}
                            numColumns={1}
                            contentContainerStyle={[styles.card, { paddingBottom: inputPath === 'MainMyBooks' ? 65 : 45 }]}
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
                            renderItem={({ item }) => (

                                <SwipeableBook
                                    item={item}
                                    inputPath='myBooks'
                                    pressHandler={pressHandler}
                                    setLoading={setLoading}
                                    filterBooks={filterBooks}
                                />
                            )}
                        />

                        :
                        <ScrollView
                            contentContainerStyle={styles.noContent}
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
                        >
                            <Text style={[styles.noContentText, { color: colors.text }]}>{isSearched ? `${t('noResultsFound')}!` : `${t('yourLibraryIsEmpty')}!`}</Text>
                        </ScrollView>
                    }

                </View>
            }
        </>

    );
}

const styles = StyleSheet.create({
    screen: {
        height: '100%',
        paddingBottom: 150,
        marginBottom: 50
    },
    searchBox: {
        paddingHorizontal: 15
    },
    radioBtnsCtn: {
        flexDirection: 'row',
        gap: 5,
        marginBottom: 10
    },
    container: {
        marginHorizontal: 'auto',
        marginTop: 15,
        marginBottom: 10,
        textAlign: 'center',
        elevation: 15,
        width: '85%'
    },
    noContent: {
        height: 300,
        justifyContent: 'center',
        alignItems: 'center'
    }, noContentText: {
        fontSize: 20
    },
    input: {
        minHeight: 50,
        borderWidth: 1,
        borderRadius: 13,
        paddingHorizontal: 15,
        fontSize: 14,
        marginTop: 18,
        marginBottom: 15,
    },
    card: {
        gap: 20,
        width: '90%',
        marginHorizontal: 'auto',
        marginTop: 20,
        borderRadius: 15,
    }
})