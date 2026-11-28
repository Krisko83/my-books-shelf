import { View, Text, ScrollView, StyleSheet, Pressable, Alert, Image, RefreshControl, TouchableOpacity } from 'react-native';
import { colors } from '../../theme.js';
import ProfileButton from '../components/ProfileButton.jsx';
import { useAuthContext } from '../contexts/auth/AuthContext.js';
import { useCallback, useState } from 'react';
import { authApi, userApi } from '../api/index.js';
import { useFocusEffect } from '@react-navigation/native';
import ActivityItem from '../components/ActivityItem.jsx';
import * as Haptics from 'expo-haptics';
import Header from '../components/Header.jsx';
import { useTranslation } from 'react-i18next';

export default function ProfileScreen({ navigation }) {
  const { logout, user } = useAuthContext();
  const [refreshing, setRefreshing] = useState(false)
  const [userInfo, setUserInfo] = useState({});
  const [loading, setLoading] = useState(false)
  const userId = user.id;


  useFocusEffect(
    useCallback(() => {

      const getUserInfo = async () => {

        setLoading(true)
        try {
          const data = await userApi.getUserInfo(userId);

          setUserInfo(data[0])

        } catch (err) {
          Alert.alert(err.message)
        } finally {
          setLoading(false)
        }
      }

      getUserInfo()
    }, [])
  )

  const { t } = useTranslation()

  const pressHandler = async (screeName, user) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    navigation.navigate(screeName, user ? userInfo : {})
  }

  const logoutHandler = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    try {
      await authApi.logout();
      // logout();

    } catch (err) {

      Alert.alert(err.message)
    } finally {
      logout();
    }
  }

  const refreshHandler = async () => {
    setRefreshing(true)
    try {
      const data = await userApi.getUserInfo(userId);

      setUserInfo(data[0]);

    } catch (err) {
      Alert.alert(err.message)
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <>
      <Header screenName={t('profile')} />
      {loading ?
        <ActivityItem />
        :
        <View style={styles.screen}>
          <ScrollView
            contentContainerStyle={styles.content}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
          >

            <View style={styles.imageContainer}>

              <View>

                <View style={styles.imageWrapper}>
                  {userInfo?.imageUrl !== '' ?
                    <Image source={{ uri: userInfo?.imageUrl }} style={styles.profileImage} />
                    :
                    <Text style={{ fontSize: 80, textAlign: 'center', alignContent: 'center' }}>👤</Text>
                  }
                </View>
              </View>

              <Text style={styles.name}>{t('name')}: {userInfo?.fullName || 'user'}</Text>
              <Text style={styles.username}>{t('username')}: {userInfo?.username || 'user'}</Text>
              <Text style={styles.email}>{t('email')}: {user.email}</Text>

            </View>

            <View style={[styles.card, { paddingVertical: 4 }]}>
              <ProfileButton icon='🏛️' name={t('myLibrary')} onPress={() => pressHandler('MainMyBooks')} />

              <ProfileButton icon='📝' name={t('editProfile')} onPress={() => pressHandler('EditProfile', userInfo)} />

              <ProfileButton icon='❤️' name={t('favorites')} onPress={() => pressHandler('Favorites')} />

              <ProfileButton icon='🛠' name={t('settings')} onPress={() => pressHandler('Settings')} />

              <ProfileButton icon='ⓘ' name={t('aboutMyBookShelf')} onPress={() => pressHandler('AboutApp')} noBorder={true} />
            </View>

            <TouchableOpacity activeOpacity={0.8} style={styles.outlineButton} onPress={logoutHandler}>
              <Text style={styles.outlineButtonText}>➜]  {t('logout')}</Text>
            </TouchableOpacity>

          </ScrollView>

        </View>
      }
    </>
  );
}


const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    width: '100%'
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 36
  },
  button: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  buttonText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '700'
  },
  outlineButton: {
    minHeight: 50,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginTop: 24
  },
  outlineButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700'
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: {
    width: 94,
    height: 94,
    borderRadius: 47,
    backgroundColor: colors.softPurple,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.primary
  },
  name: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    marginTop: 13
  },
  username: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    // marginTop: 13
  },
  email: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 4
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 35,
    marginTop: 20
  },
  imageWrapper: {
    width: 155,
    height: 155,
    borderRadius: 80,
    borderWidth: 3,
    borderColor: colors.primary,
    padding: 4,
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 80,
  },
});

