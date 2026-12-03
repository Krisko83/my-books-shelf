import { View, Text, ScrollView, StyleSheet, Image, RefreshControl, Alert, Pressable, TouchableOpacity } from 'react-native';
import { Link, useFocusEffect } from '@react-navigation/native';
import { use, useCallback, useEffect, useState } from 'react';
import { bookApi } from '../api';
import convertDate from '../utils/convertDate.js';
import ActivityItem from '../components/ActivityItem.jsx';
import * as Haptics from 'expo-haptics';
import Header from '../components/Header.jsx';
import { AuthContext } from '../contexts/auth/AuthContext.js';
import { useTranslation } from 'react-i18next';
import { Ionicons } from "@expo/vector-icons";
import { UserSettingsContext } from '../contexts/auth/UserSettingsContext.js';
import { GestureDetector, usePinchGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

export default function BookDetailsScreen({ navigation, route }) {
  const [book, setBook] = useState({})
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const bookId = route.params.bookId;
  const { user } = use(AuthContext);
  const { t } = useTranslation();
  const [favorite, setFavorite] = useState(false);
  const { colors } = use(UserSettingsContext);
  const isOwner = book.user_id === user.id;
  const scale = useSharedValue(1)

  const statusMap = {
    'want-to-read': `${t('wantToRead')}`,
    'read': `${t('read')}`,
    'reading': `${t('reading')}`
  }


  const genreMap = {
    'action': `${t('action')}`,
    'comedy': `${t('comedy')}`,
    'drama': `${t('drama')}`,
    'horror': `${t('horror')}`,
    'romance': `${t('romance')}`,
    'fantasy': `${t('fantasy')}`,
    'science-fiction': `${t('scienceFiction')}`,
    'mystery': `${t('mystery')}`,
    'crime': `${t('crime')}`,
    'other': `${t('other')}`
  }

  useFocusEffect(
    useCallback(() => {
      const getBookDetails = async () => {
        setLoading(true)

        try {
          const result = await bookApi.getBookById(bookId)

          const favorites = await bookApi.getFavorites(user.id);
          const favBook = !!favorites.find(book => book.book_id === bookId && book.user_id === user.id)
          setFavorite(favBook)

          setBook(result[0])
        } catch (err) {
          Alert.alert(err)
        } finally {
          setLoading(false)
        }
      }

      getBookDetails();
    }, [])
  )

  const ratingStars = '★'.repeat(book?.rating);


  const refreshHandler = async () => {
    setRefreshing(true);

    try {
      const result = await bookApi.getBookById(bookId)

      const favorites = await bookApi.getFavorites(user.id);
      const favBook = !!favorites.find(book => book.book_id === bookId && book.user_id === user.id)
      setFavorite(favBook)

      setBook(result[0])
    } catch (err) {
      Alert.alert(err)
    } finally {
      setRefreshing(false)
    }

  }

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

              navigation.goBack()
            } catch (err) {
              Alert.alert(err.message)
            } finally {
              setLoading(false)
            }
          },
        },
      ]
    );

  };

  const editHandler = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
    navigation.navigate('AddEdit', { bookId, inputPath: 'Edit' })
  }

  const addToFavoriteHandler = async () => {

    try {
      await bookApi.addToFavorite(bookId)

      setFavorite(true)

    } catch (err) {
      Alert.alert(err.message)
    }
  }

  const removeFromFavoriteHandler = async () => {

    try {
      await bookApi.removeFromFavorite(user.id, bookId)
      setFavorite(false)
    } catch (err) {
      Alert.alert(err)
    }

  }

  const pinchGesture = usePinchGesture({
    onUpdate: (e) => {
      scale.value *= e.scaleChange;
      scale.value = Math.max(1, Math.min(scale.value, 3));
    },

  })



  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }))

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Header screenName={t('details')} />
      {loading ?
        <ActivityItem />
        :
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
        >


          <View style={{ alignItems: 'center' }}>


            <View style={[styles.imgContainer, { backgroundColor: colors.gold }]}>
              <GestureDetector gesture={pinchGesture}>
                <Animated.View style={[styles.imgContainer, animatedStyle]} resizeMode="contain">

                  <Animated.Image source={{ uri: book.imageUrl }} style={[styles.img, { animatedStyle }]} />
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 22, position: 'absolute', top: 10, right: 10 }}>

                    {favorite ?
                      <Pressable onPress={removeFromFavoriteHandler}>
                        <Text style={{ fontSize: 22, color: colors.text }}><Ionicons name="heart" size={36} style={{ color: colors.redText }} /></Text>
                      </Pressable>
                      :
                      <Pressable onPress={addToFavoriteHandler} >
                        <Text style={{ fontSize: 22, color: colors.text }}><Ionicons name="heart-outline" size={36} style={{ color: colors.redText }} /></Text>
                      </Pressable>
                    }

                  </View>
                </Animated.View>
              </GestureDetector>
            </View>

            <Text selectable style={[styles.title, { color: colors.text }]}>{book.title}</Text>

            <Text selectable style={{ color: colors.text, marginBottom: 10, paddingLeft: 10, alignSelf: 'flex-start' }}>{t('author')}:      <Text style={[styles.author, { color: colors.muted }]}>{book.author}</Text></Text>

            <Text style={{ color: colors.text, marginBottom: 10, paddingLeft: 10, alignSelf: 'flex-start' }}>{t('rating')}:      <Text style={[styles.stars, { color: colors.gold }]}>{ratingStars}</Text></Text>


            <View style={[styles.statusContainer, { backgroundColor: colors.green }]}>
              <Text style={[styles.status, { color: colors.greenText }]}>✓ {statusMap[book.status]}</Text>
            </View>

          </View>

          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>

            <Text style={[styles.about, { color: colors.text }]}>{t('description')}: </Text>
            <Text selectable style={[styles.description, { color: colors.muted }]}>{book.description}</Text>

            <View style={styles.genreContainer}>
              <Text style={[styles.genre, { color: colors.text }]}>{t('genre')} </Text>
              <Text selectable style={[styles.genreText, { color: colors.muted }]}>{genreMap[book.genre]}</Text>
            </View>

            <View style={styles.dateContainer}>
              <Text style={[styles.date, { color: colors.text }]}>{t('dateAdded')}</Text>
              <Text selectable style={[styles.dateText, { color: colors.muted }]}>{convertDate(book.created_at)}</Text>
            </View>

          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 22 }}>

            {isOwner &&
              <>
                <TouchableOpacity activeOpacity={0.8} style={[styles.button, { backgroundColor: colors.primary }]} onPress={editHandler} >
                  <Text style={[styles.buttonText, { color: colors.buttonText }]}>✎  {t('edit')}</Text>
                </TouchableOpacity>

                <TouchableOpacity activeOpacity={0.8} style={[styles.button, { backgroundColor: colors.redText }]} onPress={() => deleteHandler(bookId)}>
                  <Text style={[styles.buttonText, { color: colors.buttonText, fontWeight: '700' }]}>▤  {t('delete')}</Text>
                </TouchableOpacity>
              </>
            }

          </View>
        </ScrollView>
      }
    </View>
  );
}


const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingBottom: 30
  },
  content: {
    padding: 22,
    paddingBottom: 36
  },
  button: {
    flex: 1,
    minHeight: 52,
    borderRadius: 16,
    textAlign: 'center',
    paddingVertical: 15
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center'
  },
  card: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    marginTop: 25
  },
  imgContainer: {
    position: 'relative',
    width: '100%',
    height: 300,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    overflow: 'hidden'
  },
  img: {
    width: '100%',
    height: '100%'
  },
  title: {
    fontSize: 25,
    fontWeight: '900',
    marginTop: 22,
    marginBottom: 20,
    justifyContent: 'center'
  },
  author: {
    marginTop: 5,
    alignSelf: 'flex-end'
  },
  stars: {
    fontSize: 20, marginTop: 13,
    alignSelf: 'flex-end'
  },
  statusContainer: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 7,
    marginTop: 13
  },
  status: {
    fontSize: 12,
    fontWeight: '700'
  },
  about: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 9
  },
  description: {
    lineHeight: 23,
    fontSize: 14
  },
  genreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20
  },
  genreText: {
    fontSize: 12
  },
  genre: {
    fontWeight: '700',
    fontSize: 12,
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12
  },
  dateText: {
    fontSize: 12
  },
  date: {
    fontWeight: '700',
    fontSize: 12
  }
});