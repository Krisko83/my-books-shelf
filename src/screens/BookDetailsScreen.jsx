import { View, Text, ScrollView, StyleSheet, RefreshControl, Pressable, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Ionicons } from "@expo/vector-icons";
import { GestureDetector, usePinchGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { toast } from 'react-native-toastify-expo';

import { bookApi, userApi } from '../api';
import { useUserSettingsContext } from '../contexts/user/UserSettingsContext.js';
import { useAuthContext } from '../contexts/auth/AuthContext.js';
import useDeleteEdit from '../hooks/useDeleteEdit.js';
import convertDate from '../utils/convertDate.js';
import ActivityItem from '../components/ActivityItem.jsx';
import Header from '../components/Header.jsx';
import useMapping from '../hooks/useMapping.js';


export default function BookDetailsScreen({ route }) {
  const [book, setBook] = useState({})
  const [refreshing, setRefreshing] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [ownerUsername, setOwnerUsername] = useState('')
  const [isOwner, setIsOwner] = useState(false)
  const { user } = useAuthContext()
  const { t } = useTranslation();
  const { colors } = useUserSettingsContext()
  const { genreMap, statusMap } = useMapping()
  const { deleteHandler, editHandler, loading, setLoading } = useDeleteEdit()
  const bookId = route.params.bookId;
  const scale = useSharedValue(1)

  useFocusEffect(
    useCallback(() => {
      const getBookDetails = async () => {
        setLoading(true)

        try {
          const result = await bookApi.getBookById(bookId)

          if (result[0].user_id !== user.id) {
            const ownerData = await userApi.getUserInfo(result[0].user_id);
            setOwnerUsername(ownerData[0].username || 'Unknown user');
          } else {
            setIsOwner(true)
          }

          const favorites = await bookApi.getFavorites(user.id);
          const favBook = !!favorites.find(book => book.book_id === bookId && book.user_id === user.id)
          setFavorite(favBook)

          setBook(result[0])
        } catch (err) {

          toast.error(err.message)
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
      toast.error(err.message)
    } finally {
      setRefreshing(false)
    }

  }

  const addToFavoriteHandler = async () => {

    try {
      await bookApi.addToFavorite(bookId)

      setFavorite(true)

    } catch (err) {
      toast.error(err.message)
    }
  }

  const removeFromFavoriteHandler = async () => {

    try {
      await bookApi.removeFromFavorite(user.id, bookId)
      setFavorite(false)
    } catch (err) {
      toast.error(err.message)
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


          <View>


            <View style={[styles.imgContainer, { backgroundColor: colors.muted }]}>
              <GestureDetector gesture={pinchGesture}>
                <Animated.View style={[styles.animated, animatedStyle]} resizeMode="contain">

                  <Animated.Image source={{ uri: book.imageUrl }} style={[styles.img, { animatedStyle }]} />
                  <View style={styles.imgBox}>

                    {favorite ?
                      <Pressable onPress={removeFromFavoriteHandler}>
                        <Text style={[styles.iconCtn, { color: colors.text }]}><Ionicons name="heart" size={36} style={{ color: colors.redText }} /></Text>
                      </Pressable>
                      :
                      <Pressable onPress={addToFavoriteHandler} >
                        <Text style={[styles.iconCtn, { color: colors.text }]}><Ionicons name="heart-outline" size={36} style={{ color: colors.redText }} /></Text>
                      </Pressable>
                    }

                  </View>
                </Animated.View>
              </GestureDetector>
            </View>


            <Text selectable style={[styles.title, { color: colors.text }]}>{book.title}</Text>

            <Text selectable style={[styles.authorCtn, { color: colors.text }]}>{t('author')}:   <Text style={[styles.author, { color: colors.muted }]}>{book.author}</Text></Text>

            <Text style={[styles.starCtn, { color: colors.text }]}>{t('rating')}:   <Text style={[styles.stars, { color: colors.gold }]}>{ratingStars}</Text></Text>


            <View style={[styles.statusContainer, { backgroundColor: statusMap[book.status] === 'Want to Read' ? colors.softPurple : colors.green }]}>
              <Text style={[styles.status, {  color: statusMap[book.status] === 'Want to Read' ? colors.primary : colors.greenText }]}>✓ {statusMap[book.status]}</Text>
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

            {!isOwner &&
              <View style={styles.dateContainer}>
                <Text style={[styles.date, { color: colors.text }]}>Added by:</Text>
                <Text selectable style={[styles.dateText, { color: colors.muted }]}>{ownerUsername}</Text>
              </View>
            }

          </View>

          <View style={styles.btnContainer}>

            {isOwner &&
              <>
                <TouchableOpacity activeOpacity={0.8} style={[styles.button, { backgroundColor: colors.primary }]} onPress={() => editHandler(bookId)} >
                  <Text style={[styles.buttonText, { color: colors.buttonText }]}>✎  {t('edit')}</Text>
                </TouchableOpacity>

                <TouchableOpacity activeOpacity={0.8} style={[styles.button, { backgroundColor: colors.redText }]} onPress={() => deleteHandler(bookId)}>
                  <Text style={[styles.buttonText, { color: colors.buttonText }]}>▤  {t('delete')}</Text>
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
    paddingBottom: 40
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
    textAlign: 'center',
    fontWeight: '700'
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
  animated: {
    width: '100%',
    height: '100%',

  },
  img: {
    width: '100%',
    height: '100%'
  },
  imgBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 22,
    position: 'absolute',
    top: 10,
    right: 10
  },
  title: {
    fontSize: 25,
    fontWeight: '900',
    marginTop: 22,
    marginBottom: 20,
    width: '100%',
    textAlign: 'center'
  },
  author: {
    marginTop: 5,
    alignSelf: 'flex-end'
  },
  stars: {
    fontSize: 20,
    marginTop: 13,
    alignSelf: 'flex-end'
  },
  statusContainer: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 7,
    marginTop: 13,
    maxWidth: '66%',
    alignSelf: 'flex-start',
  },
  status: {
    fontSize: 12,
    fontWeight: '700',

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
  },
  iconCtn: {
    fontSize: 22,
  },
  authorCtn: {
    marginBottom: 10,
    paddingLeft: 10,
    alignSelf: 'flex-start'
  },
  starCtn: {
    marginBottom: 10,
    paddingLeft: 10,
    alignSelf: 'flex-start'
  },
  btnContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22
  }

});