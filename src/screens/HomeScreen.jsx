import { View, Text, ScrollView, StyleSheet, RefreshControl, FlatList, Pressable, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { use, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UserSettingsContext } from '../contexts/auth/UserSettingsContext.js';
import { toast } from 'react-native-toastify-expo';
import * as Haptics from 'expo-haptics';

import { useAuthContext } from '../contexts/auth/AuthContext.js';
import { bookApi, userApi } from '../api';
import HomeBanner from '../components/HomeBanner.jsx';
import BookItem from '../components/BookItem.jsx';
import ActivityItem from '../components/ActivityItem.jsx';
import Header from '../components/Header.jsx';


export default function HomeScreen({ navigation }) {

  const [books, setBooks] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false)
  const { user, logout } = useAuthContext();
  const [userInfo, setUserInfo] = useState('User');
  const { t } = useTranslation();
  const { colors } = use(UserSettingsContext);


  useFocusEffect(

    useCallback(() => {

      const getBooks = async () => {
        setLoading(true)
        try {
          const data = await bookApi.getLastFourBooks(user.id);
          setBooks(data);

          const userInfo = await userApi.getUserInfo(user.id)

          setUserInfo(userInfo[0]);

        } catch (err) {
          toast.error(err.message)
        } finally {
          setLoading(false)
        }
      };

      getBooks();
    }, [])

  )


  const pressHandler = async (bookId) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    navigation.navigate('Details', { bookId })
  }

  const refreshHandler = async () => {
    setRefreshing(true);

    try {
      const data = await bookApi.getLastFourBooks(user.id);
      setBooks(data)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setRefreshing(false)
    }
  }

  const seeAllHandler = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    navigation.navigate('MainMyBooks')
  }

  const goToOtherUsersBookHandler = () => {
    navigation.navigate('UsersBooks', { inputPath: 'Home' })
  }

  return (
    <>
      <Header {...user} {...userInfo} onLogout={logout} screenName='Home' />


      {loading ?
        <ActivityItem />
        :
        <View style={[styles.screen, { backgroundColor: colors.background }]}>


          <ScrollView
            contentContainerStyle={{ padding: 20, paddingHorizontal: 10, paddingBottom: 50 }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
          >
            <HomeBanner />


            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13, marginTop: 15 }}>
              <Text style={{ color: colors.text, fontSize: 19, fontWeight: '800' }}>{t('myLibrary')}</Text>

              {books.length > 3 &&
                <Pressable onPress={seeAllHandler} >
                  <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>{t('seeAll')}</Text>
                </Pressable>
              }

            </View>

            {books.length
              ?

              <View style={styles.libContainer}>
                <FlatList
                  data={books.slice(0, 3)}
                  keyExtractor={item => item.id}
                  horizontal
                  contentContainerStyle={{ gap: 10, paddingHorizontal: 10 }}
                  renderItem={({ item }) => (
                    <View key={item.id} style={[styles.cart, { backgroundColor: colors.surface }]}>
                      <Pressable onPress={() => pressHandler(item.id)} >
                        <BookItem {...item} />
                      </Pressable>
                    </View>
                  )}
                />

              </View>
              :
              <ScrollView
                contentContainerStyle={{ height: 300, justifyContent: 'center', alignItems: 'center' }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
              >
                <Text style={{ color: colors.text, fontSize: 20 }}>{t('yourLibraryIsEmpty')}!</Text>
              </ScrollView>
            }
            <View>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.button, { backgroundColor: colors.primary }]}
                onPress={goToOtherUsersBookHandler}
              >
                <Text style={[styles.buttonText, { color: colors.buttonText }]}>{t('findOutWhatOtherUsersRead')}</Text>
              </TouchableOpacity>
            </View>

          </ScrollView>

        </View>
      }
    </>
  );
}


const styles = StyleSheet.create({
  cart: {
    marginBottom: 10,
    textAlign: 'center',
    elevation: 5,
    flex: 1,
    width: 187,
    borderRadius: 15
  },
  libContainer: {
    marginBottom: 30
  },
  screen: {
    flex: 1,
  },
  button: {
    minHeight: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700'
  },
})