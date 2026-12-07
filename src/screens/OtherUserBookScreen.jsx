import { useFocusEffect } from "@react-navigation/native";
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useCallback, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "react-native-toastify-expo";
import * as Haptics from 'expo-haptics';

import { useAuthContext } from "../contexts/auth/AuthContext.js";
import { useUserSettingsContext } from "../contexts/user/UserSettingsContext.js";
import { bookApi } from "../api/index.js";
import RadioButton from "../components/RadioButton.jsx";
import ActivityItem from "../components/ActivityItem.jsx";
import Header from "../components/Header.jsx";
import BookItem from "../components/BookItem.jsx";
import { Ionicons } from "@expo/vector-icons";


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
    const { user } = useAuthContext()
    const { t } = useTranslation();
    const inputPath = route.params?.inputPath;
    const { colors } = useUserSettingsContext()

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
            const data = await bookApi.getAllUsersBooks(user.id)
            setBooks(data)
        } catch (err) {
            toast.error(err.message)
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
        
        if(sortStatus === 'author') { 
            newOrder = newOrder === 'desc' ? 'asc' : 'desc' 
        }

        try {
            setIsSearched(true)
            const data = await bookApi.searchUsersBook(user.id, searchWord, sortStatus, newOrder);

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
            const data = await bookApi.searchUsersBook(user.id, searchWord, '')

            setBooks(data)
        } catch (err) {
            toast.error(err.message)
        }
    }

    const swithOrder = () => {
        const newOrder = order === 'desc' ? 'asc' : 'desc'

        const sortData = getValues();
        setOrder(newOrder)

        if (sortData.sort === 'all') return;

        submitSortHandler(sortData, newOrder)
    }

    const clearHandler = (onChange) => {
        onChange('')
        refreshHandler()
    }

    return (
        <>
            <Header screenName={t('findBook')} />
            {loading ?
                <ActivityItem />
                :
                <View style={[styles.screen, { backgroundColor: colors.background }]} >

                    <View style={{ paddingHorizontal: 15 }} >
                        <Controller
                            control={control}
                            name='search'
                            render={({ field: { onChange, value } }) => (
                                <View style={{ position: 'relative' }}>

                                    <TextInput
                                        style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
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


                        <Text style={[styles.sort, { color: colors.text }]} >{t('sortBy')}:</Text>
                        <Controller
                            control={control}
                            name='sort'
                            render={({ field: { onChange, value } }) => (
                                <View style={styles.radioBtnsCnt}>

                                    <Pressable onPress={swithOrder} style={[styles.orderBtn, { backgroundColor: colors.primary }]}>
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
                            contentContainerStyle={{ paddingBottom: inputPath === 'Home' ? 65 : 15, borderRadius: 15 }}
                            vertical
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
                            renderItem={({ item }) => (

                                < View style={[styles.container, { backgroundColor: colors.surface }]}>

                                    <Pressable onPress={() => pressHandler(item.id)} >
                                        <BookItem {...item} inputPath='myBooks' />
                                    </Pressable>

                                </View>
                            )}
                        />

                        :
                        <ScrollView
                            contentContainerStyle={styles.noContentCtn}
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
                        >
                            <Text style={[styles.noContentText, { color: colors.text }]}>{isSearched ? `${t('noResultsFound')}!` : `${t('noBooksFound')}`}</Text>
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
        paddingBottom: 150
    },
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
    noContentCtn: {
        height: 300,
        justifyContent: 'center',
        alignItems: 'center'
    },
    noContentText: {
        fontSize: 20
    },
    sort: {
        marginBottom: 10,
        fontSize: 12
    },
    radioBtnsCnt: {
        flexDirection: 'row',
        gap: 5,
        marginBottom: 10
    },
    orderBtn: {
        width: 30,
        borderRadius: 5,
        justifyContent: 'center',
        alignItems: 'center'
    }
})