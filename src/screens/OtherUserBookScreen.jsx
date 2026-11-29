import { useFocusEffect } from "@react-navigation/native";
import { Alert, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import BookItem from "../components/BookItem.jsx";
import { use, useCallback, useEffect, useState } from "react";
import { bookApi } from "../api/index.js";
import { Controller, get, set, useForm } from "react-hook-form";
// import { colors } from "../../theme.js";
import RadioButton from "../components/RadioButton.jsx";
import ActivityItem from "../components/ActivityItem.jsx";
import Header from "../components/Header.jsx";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../contexts/auth/AuthContext.js";
import * as Haptics from 'expo-haptics';
import { UserSettingsContext } from "../contexts/auth/UserSettingsContext.js";

export default function OtherUserBookScreen({ navigation, route }) {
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
    const [order, setOrder] = useState('desc')
    const { user } = use(AuthContext);
    const { t } = useTranslation();
    const inputPath = route.params?.inputPath;
    const { colors } = use(UserSettingsContext);

    useFocusEffect(
        useCallback(() => {
            const getMybook = async () => {
                reset()
                setOrder('desc');

                try {
                    setLoading(true)
                    const allBooks = await bookApi.getAllUsersBooks(user.id)

                    setBooks(allBooks)
                } catch (err) {
                    Alert.alert(err.message)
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
            const data = await bookApi.getAllUsersBooks(user.id)
            setBooks(data)
        } catch (err) {
            Alert.alert(err)
        } finally {
            setRefreshing(false)
        }
    }

    const submitSortHandler = async (data, newOrder = order) => {
        let sortStatus = data.sort;
        const searchWord = getValues().search;

        if (sortStatus === 'all') {
            sortStatus = '';
        }

        try {
            setIsSearched(true)
            const data = await bookApi.searchUsersBook(user.id, searchWord, sortStatus, newOrder);

            setBooks(data)
        } catch (err) {
            Alert.alert(err.message)
        }

    }

    const submitSearchHandler = async (data) => {
        const searchWord = data.search;
        const sortParam = data.sort;

        if (getValues().sort !== '') {
            setValue('sort', 'all')
        }

        try {
            setIsSearched(true)
            const data = await bookApi.searchUsersBook(user.id, searchWord, '')

            setBooks(data)
        } catch (err) {
            Alert.alert(err.message)
        }
    }

    const swithOrder = () => {
        const newOrder = order === 'desc' ? 'asc' : 'desc'
        setOrder(newOrder)

        const sortData = getValues();
        submitSortHandler(sortData, newOrder)
    }

    return (
        <>
            <Header screenName={t('allUsersBooks')} />
            {loading ?
                <ActivityItem />
                :
                <View style={{ marginBottom: inputPath === 'Home' ? 50 : 100, paddingBottom: inputPath === 'Home' ? 240 : 200, backgroundColor: colors.background }} >

                    <View style={{ paddingHorizontal: 15 }} >
                        <Controller
                            control={control}
                            name='search'
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                    style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
                                    placeholder={`⌕ ${t('searchBooks')}...`}
                                    placeholderTextColor={colors.muted}
                                    onSubmitEditing={handleSubmit(submitSearchHandler)}
                                    onChangeText={onChange}
                                    value={value}
                                />
                            )}
                        />


                        <Text style={{ marginBottom: 10, fontSize: 12 }} >{t('sortBy')}:</Text>
                        <Controller
                            control={control}
                            name='sort'
                            render={({ field: { onChange, value } }) => (
                                <View style={{ flexDirection: 'row', gap: 5, marginBottom: 10 }}>
                                    {/* <RadioButton
                                        label={t('all')}
                                        selected={value === 'all'}
                                        onPress={async () => {
                                            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                                            onChange('all')
                                            submitSortHandler({ sort: 'all' })
                                        }}
                                    /> */}

                                    <Pressable onPress={swithOrder} style={{ width: 30, backgroundColor: colors.primary, borderRadius: 5, justifyContent: 'center', alignItems: 'center' }}>
                                        <Text style={{ fontSize: 20, color: colors.surface }}>{order === 'desc' ? '↓' : '↑'}</Text>
                                    </Pressable>


                                    <RadioButton
                                        label={t('rating')}
                                        selected={value === 'rating'}
                                        onPress={async () => {
                                            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                                            onChange('rating')
                                            submitSortHandler({ sort: 'rating' })
                                        }}
                                    />

                                    <RadioButton
                                        label={t('author')}
                                        selected={value === 'author'}
                                        onPress={async () => {
                                            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                                            onChange('author')
                                            submitSortHandler({ sort: 'author' })
                                        }}
                                    />

                                    <RadioButton
                                        label={t('date')}
                                        selected={value === 'created_at'}
                                        onPress={async () => {
                                            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                                            onChange('created_at')
                                            submitSortHandler({ sort: 'created_at' })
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
                            contentContainerStyle={{ paddingBottom: inputPath === 'Home' ? 65 : 15 }}
                            vertical
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
                            renderItem={({ item }) => (

                                < View style={[styles.container, { backgroundColor: colors.surface }]}>

                                    <Pressable onPress={() => pressHandler(item.id)} screen='Details' >
                                        <BookItem {...item} inputPath='myBooks' />
                                    </Pressable>

                                </View>
                            )}
                        />

                        :
                        <ScrollView
                            contentContainerStyle={{ height: 300, justifyContent: 'center', alignItems: 'center' }}
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
                        >
                            <Text style={{ fontWeight: 'bold', fontSize: 20 }}>{isSearched ? 'No results found!' : 'Your Library is Empty!'}</Text>
                        </ScrollView>
                    }

                </View>
            }
        </>

    );
}

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 'auto',
        marginTop: 15,
        marginBottom: 10,
        textAlign: 'center',
        elevation: 15,
        width: '85%'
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
})