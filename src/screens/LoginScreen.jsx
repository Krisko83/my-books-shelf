import { View, Text, TextInput, ScrollView, StyleSheet, KeyboardAvoidingView, Pressable, Keyboard, TouchableOpacity, RefreshControl, Image } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-native-toastify-expo';
import * as Haptics from 'expo-haptics';

import { getErrorMessage } from '../utils/error.utils.js';
import { useAuthContext } from '../contexts/auth/AuthContext.js';
import { authApi } from '../api/index.js';
import ActivityItem from '../components/ActivityItem.jsx';
import Header from '../components/Header.jsx';
import EyeIcon from '../components/EyeIcon.jsx';
import { useUserSettingsContext } from '../contexts/user/UserSettingsContext.js';


export default function LoginScreen({ navigation, route }) {
  const { handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm({
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      email: '',
      password: ''
    }
  })
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false)

  const { login } = useAuthContext();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef(null);
  const secondInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const inputPath = route?.params.inputPath;
  const { t } = useTranslation()
  const { colors } = useUserSettingsContext()


  const submitHandler = async (data) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
    Keyboard.dismiss();

    setLoading(true);

    try {
      const userData = await authApi.login(data)

      login(userData);

      toast.success(`${t('successfullogin')}!`)
      reset()
    } catch (err) {
 
      if (err.status === 400) {
        toast.error(`${t('invalidEmailOrPassword')}!`)

      } else {
        toast.error(getErrorMessage(err))
      }

    } finally {
      setLoading(false);
    }

  }

  const switchPasswordVisibility = (field) => {

    setIsPasswordVisible(state => ({
      ...state,
      [field]: isPasswordVisible[field] ? false : true
    }))
  }


  const handleFirstFocus = () => {
    emailInputRef.current?.measureLayout(
      scrollViewRef.current,
      (x, y) => {
        scrollViewRef.current?.scrollTo({
          y: y - 60,
          animated: true
        });
      },
    );
  };

  const goToRegisterHandler = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)

    if (inputPath !== 'Welcome') {
      navigation.goBack()
    } else {
      navigation.navigate('Register', { inputPath: 'Register' })
    }
  }

  const refreshHandler = () => {
    setRefreshing(true)
    reset();
    setRefreshing(false)
  }

  return (

    <>
      <Header screenName={t('login')} />

      {loading ?
        <ActivityItem action={`${t('Signing...')}`} />

        :

        <View style={[styles.screen, { backgroundColor: colors.background }]}>
          <KeyboardAvoidingView behavior='padding' style={{ flex: 1 }}>

            <ScrollView
              contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 65 }]}
              keyboardShouldPersistTaps="handled"
              ref={scrollViewRef}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
            >

              <View style={styles.titleCtn}>

                <View style={styles.bookIcon}>
                  <Image source={require('../../assets/logo.png')} style={styles.image} />
                </View>
                
                <Text style={[styles.title, { color: colors.text }]}>My BookShelf</Text>
              </View>

              <Text style={[styles.heading, { color: colors.text }]}>{t('welcomeBack')}</Text>

              <Text style={[styles.subheading, { color: colors.muted }]}>{t('signInToYourAccount')}</Text>

              <View onFocus={handleFirstFocus}>

                <Text style={[styles.label, { color: colors.text, }]}>{t('emailAddress')}</Text>

                <Controller
                  control={control}
                  name='email'
                  rules={{
                    required: `${t('emailIsRequired')}`,
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: `${t('invalidEmailAddress')}`
                    }
                  }}
                  render={({ field: { onBlur, onChange, value } }) => (
                    <TextInput
                      ref={emailInputRef}
                      submitBehavior="submit"
                      style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
                      placeholder="you@example.com"
                      placeholderTextColor={colors.muted}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      onSubmitEditing={() => secondInputRef.current?.focus()}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      returnKeyType="next"
                    />
                  )}
                />

                {errors.email &&
                  <Text style={[styles.error, { color: colors.error }]}>{errors.email.message}</Text>
                }

                <Text style={[styles.label, { color: colors.text, }]}>{t('password')}</Text>

                <Controller
                  control={control}
                  name='password'
                  rules={{
                    required: `${t('passwordIsRequired')}`,
                    minLength: {
                      value: 6,
                      message: `${t('passwordShouldBeAtLeast6CharactersLong')}!`
                    }
                  }}
                  render={({ field: { onBlur, onChange, value } }) => (
                    <View style={styles.inputContainer}>
                      <TextInput
                        ref={secondInputRef}
                        submitBehavior="submit"
                        style={[styles.input, { flex: 1, borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        onSubmitEditing={handleSubmit(submitHandler)}
                        placeholder={t('enterYourPassword')}
                        placeholderTextColor={colors.muted}
                        secureTextEntry={!isPasswordVisible['password']}
                        autoCapitalize="none"
                      />

                      <Pressable
                        onPress={() => switchPasswordVisibility('password')}
                        style={styles.eyeIcon}
                      >
                        <EyeIcon isVisible={isPasswordVisible['password']} />
                      </Pressable>
                    </View>
                  )}
                />

                {errors.password &&
                  <Text style={[styles.error, { color: colors.error }]}>{errors.password.message}</Text>
                }

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[styles.button, { backgroundColor: colors.primary }]}
                  onPress={handleSubmit(submitHandler)}
                  disabled={isSubmitting}>
                  <Text style={[styles.buttonText, { color: colors.buttonText }]}>{isSubmitting ? `${t('signing')}...` : `${t('signIn')}`}</Text>
                </TouchableOpacity>
              </View>



              <View style={styles.linkCtn}>

                <Text style={[styles.linkText, { color: colors.muted }]}>{`${t('dontHaveAnAccount')}?`}</Text>
                <Pressable onPress={() => goToRegisterHandler()}>
                  <Text style={[styles.link, { color: colors.primary }]}> {t('registerAccount')}</Text>
                </Pressable>
              </View>

            </ScrollView>

          </KeyboardAvoidingView>
        </View>
      }
    </>
  );
}


const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: '100%',
  },
  content: {
    paddingLeft: 22,
    paddingRight: 22,
    paddingBottom: 36,
    flexGrow: 1,
    justifyContent: 'center',
  },
  heading: {
    fontSize: 27,
    fontWeight: '800'
  },
  titleCtn: {
    alignItems: 'center',
    marginBottom: 34
  },
  title: {
    fontSize: 23,
    fontWeight: '900'
  },
  subheading: {
    fontSize: 14,
    marginTop: 6,
    marginBottom: 28,
    lineHeight: 21
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 15,
    fontSize: 14,
    marginBottom: 20,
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
  error: {
    marginBottom: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  inputEye: {
    flex: 1,
  },

  eyeIcon: {
    position: 'absolute',
    right: 15,
    paddingBottom: 14,
  },
  linkCtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    gap: 3
  },
  linkText: {
    textAlign: 'center',
    marginTop: 28,
    fontSize: 13
  },
  link: {
    fontWeight: '700'
  },
  linkBtn: {
    fontSize: 20
  },
  bookIcon: {
    width: 120,
    height: 120
  },
  image: {
    width: "100%",
    height: '100%'
  }
});
