import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { bookApi } from "../api/index.js";
import { useAuthContext } from "../contexts/auth/AuthContext.js";
import { Alert, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { colors } from "../../theme.js";
import BookItem from "../components/BookItem.jsx";
import * as Haptics from 'expo-haptics';
import Header from "../components/Header.jsx";
import ActivityItem from "../components/ActivityItem.jsx";

export default function MyFavoritesScreen({ navigation }) {
    const [books, setBooks] = useState([]);
    const [refreshing, setRefreshing] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const { t } = useTranslation()
    const { user } = useAuthContext();

    useFocusEffect(
        useCallback(() => {
            const loadFavorites = async () => {

                try {
                    setIsLoading(true)
                    const favoritesIds = await bookApi.getFavorites(user.id)
                    const bookIds = favoritesIds.map(b => b.book_id);

                    const favBooks = await bookApi.getFavoriteBooks({
                        params: {
                            id: `in.(${bookIds.join(',')})`
                        }
                    })

                    setBooks(favBooks)
                } catch (err) {
                    Alert.alert(err.message)
                } finally {
                    setIsLoading(false)
                }
            }

            loadFavorites()
        }, [])
    )

    const refreshHandler = async () => {
        setRefreshing(true);

        try {
            const favoritesIds = await bookApi.getFavorites(user.id)
            const bookIds = favoritesIds.map(b => b.book_id);

            const favBooks = await bookApi.getFavoriteBooks({
                params: {
                    id: `in.(${bookIds.join(',')})`
                }
            })

            setBooks(favBooks)
        } catch (err) {
            Alert.alert(err.message)
        } finally {
            setRefreshing(false)
        }
    }

    const pressHandler = async (bookId) => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
        navigation.navigate('Details', { bookId })
    }


    return (
        <>
            <Header screenName={t('favorites')} />

            {isLoading ?
                <ActivityItem />
                :

                <View style={{ marginBottom: 60, paddingBottom: 130 , backgroundColor: colors.background}} >

                    {books.length > 0
                        ?
                        <FlatList
                            data={books}
                            keyExtractor={(item) => item.id}
                            numColumns={1}
                            // contentContainerStyle={{ paddingBottom: 15 }}
                            vertical
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
                            renderItem={({ item }) => (

                                < View style={styles.container}>

                                    <Pressable onPress={() => pressHandler(item.id)} >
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
                            <Text style={{ fontWeight: 'bold', fontSize: 20 }}>{t('yourFavoriteListIsEmpty')}!</Text>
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
        backgroundColor: colors.surface,
        elevation: 15,
        width: '85%'
    },
    input: {
        minHeight: 50,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 13,
        paddingHorizontal: 15,
        backgroundColor: colors.surface,
        color: colors.text,
        fontSize: 14,
        marginBottom: 17,
    },
})