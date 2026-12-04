import { View, Text, StyleSheet, Image, Pressable, TouchableOpacity, StatusBar } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { use } from 'react';
import { UserSettingsContext } from '../contexts/auth/UserSettingsContext.js';

export default function WelcomeScreen({ navigation }) {
  const { t } = useTranslation();
  const { colors, isDarkMode } = use(UserSettingsContext);


  const submitHandler = async (screenName) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    navigation.navigate(screenName, { inputPath: 'Welcome' })
  }

  return (
    <>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {isDarkMode ?
          <Image source={require('../assets/dark.png')} style={styles.image} />
          :
          <Image source={require('../assets/light.png')} style={styles.image} />
        }

        <View style={styles.overlay}>

          {/* <View>
          <Text style={styles.logo}></Text>
        </View> */}

          <View style={styles.brand}>
            <Text style={[styles.title, { color: colors.primaryDark }]}>My BookShelf</Text>
            <Text style={[styles.subtitle, { color: colors.subtitle }]}>{t('yourPersonalLibrary')}{"\n"}{t('alwaysWithYou')}.</Text>
          </View>

          <View style={{ width: '100%', paddingBottom: 20, justifyContent: 'center' }}>

            <TouchableOpacity activeOpacity={0.95} style={[styles.button, { backgroundColor: colors.primary }]} onPress={() => submitHandler('Register')}>
              <Text style={[styles.buttonText, { color: colors.buttonText }]}>{t('getStarted')}</Text>
            </TouchableOpacity>

            <Pressable onPress={() => submitHandler('Login')} style={{ marginTop: 15 }} >
              <Text style={[styles.signIn, { color: colors.muted }]}>{`${t('youHaveAnAccount')}?`}
                <Text style={{ color: colors.primary, fontWeight: '700' }}> {t('signIn')}</Text>
              </Text>
            </Pressable>

          </View>

        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
    height: '100%',
    paddingBottom: 50
  },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    width: '100%',
    height: '100%',
  },
  overlay: {
    height: '100%',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 52,
    fontWeight: 'bold',
    textAlign: "center",
    marginBottom: 50
  },
  subtitle: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 20,
  },
  brand: {
    // marginBottom: 100,
    marginTop: 140
  },
  button: {
    minHeight: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    width: '80%',
    margin: 'auto',

  },
  buttonText: {
    fontWeight: 'bold',
  },
  logo: {
    fontSize: 200,
    marginTop: 60
  },
  signIn: {
    textAlign: 'center',
    fontSize: 13,
  },
});



