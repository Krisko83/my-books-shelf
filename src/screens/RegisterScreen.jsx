import { View, Text, TextInput, ScrollView, StyleSheet, KeyboardAvoidingView, Pressable, Keyboard, TouchableOpacity, RefreshControl, Image } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { useState, useRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-native-toastify-expo';
import * as Haptics from 'expo-haptics';

import { getErrorMessage } from '../utils/error.utils.js';
import { useAuthContext } from '../contexts/auth/AuthContext.js';
import { authApi, userApi } from '../api/index.js';
import Header from '../components/Header.jsx';
import EyeIcon from '../components/EyeIcon.jsx';
import ActivityItem from '../components/ActivityItem.jsx';
import { useUserSettingsContext } from '../contexts/user/UserSettingsContext.js';


export default function RegisterScreen({ navigation, route }) {
  const { control, reset, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm({
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: ''
    }
  })

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const { register } = useAuthContext()
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef(null);
  const secondInputRef = useRef(null)
  const thirdInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const { t } = useTranslation();
  const { colors } = useUserSettingsContext()
  const inputPath = route?.params.inputPath;

  const submitHandler = async (data) => {
    Keyboard.dismiss();
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
    setLoading(true)

    try {
      const userData = await authApi.register(data)

      register(userData);

      await userApi.createUserInfo({
        fullName: '',
        username: '',
        gender: '',
        age: '',
        country_name: '',
        country_cca2: '',
        imageUrl: '',
      });

      toast.success(`${t('successfulRegistration')}!`)
      reset();
    } catch (err) {
      
      if (err.status === 422) {
        toast.error(`${t(getErrorMessage(err))}`)
      } else {
        toast.error(getErrorMessage(err))
      }

    } finally {
      setLoading(false)
    }
  };

  const goToLoginHandler = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    if (inputPath !== 'Welcome') {
      navigation.goBack()

    } else {
      navigation.navigate('Login', { inputPath: 'Login' })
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
          y: y - 30,
          animated: true
        });
      },
    );
  };

  const refreshHandler = () => {
    setRefreshing(true)
    reset();
    setRefreshing(false)
  }


  return (
    <>
      <Header screenName={t('register')} />

      {loading ?
        <ActivityItem action={`${t('creatingAccount')}...`} />
        :

        <View style={[styles.screen, { backgroundColor: colors.background }]}>
          <KeyboardAvoidingView behavior='padding' contentContainerStyle={{ flex: 1 }} >

            <ScrollView
              contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 65, backgroundColor: colors.background }]}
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

              <Text style={[styles.heading, { color: colors.text }]}>{t('createAccount')}</Text>


              <View onFocus={handleFirstFocus}>

                <Text style={[styles.label, { color: colors.text }]}>{t('emailAddress')}</Text>

                <Controller
                  control={control}
                  name='email'
                  rules={{
                    required: `${t('emailIsRequired')}!`,
                    maxLength: {
                      value: 30,
                      message: `${t('emailShouldBeNoMoreThen30charactersLong')}!`
                    },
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
                      returnKeyType="next"
                      autoCapitalize="none"
                    />
                  )}
                />

                {errors.email &&
                  <Text style={[styles.error, { color: colors.error }]}>{errors.email.message}</Text>
                }

                <Text style={[styles.label, { color: colors.text }]}>{t('password')}</Text>

                <Controller
                  control={control}
                  name='password'
                  rules={{
                    required: `${t('passwordIsRequired')}!`,
                    minLength: {
                      value: 6,
                      message: `${t('passwordShouldBeAtLeast6CharactersLong')}!`
                    },
                    maxLength: {
                      value: 20,
                      message: `${t('passwordShouldBeNoMoreThen20CharactersLong')}!`
                    },
                    pattern: {
                      value: /^(?=.*[A-Z])(?=.*[!@#$%^&*])/,
                      message: `${t('passwordMustContainAtLeastOneUppercaseLetterAndOneSpecialCharacter')}!`
                    },
                  }}
                  render={({ field: { onBlur, onChange, value } }) => (
                    <View style={styles.inputContainer}>
                      <TextInput
                        ref={secondInputRef}
                        submitBehavior="submit"
                        style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        onSubmitEditing={() => thirdInputRef.current?.focus()}
                        placeholder={t('createAPassword')}
                        placeholderTextColor={colors.muted}
                        returnKeyType="next"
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

                <Text style={[styles.label, { color: colors.text }]}>{t('confirmPassword')}</Text>

                <Controller
                  control={control}
                  name='confirmPassword'
                  rules={{
                    required: `${t('confirmPasswordIsRequired')}!`,
                    validate: value => value === getValues('password') || `${t('passwordsDontMatch')}!`
                  }}
                  render={({ field: { onBlur, onChange, value } }) => (
                    <View style={styles.inputContainer}>

                      <TextInput
                        ref={thirdInputRef}
                        submitBehavior="submit"
                        style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        onSubmitEditing={handleSubmit(submitHandler)}
                        placeholder={t('repeatYourPassword')}
                        placeholderTextColor={colors.muted}
                        secureTextEntry={!isPasswordVisible['confirmPassword']}
                        autoCapitalize="none"
                        returnKeyType="done"
                      />

                      <Pressable
                        onPress={() => switchPasswordVisibility('confirmPassword')}
                        style={styles.eyeIcon}
                      >
                        <EyeIcon isVisible={isPasswordVisible['confirmPassword']} />
                      </Pressable>
                    </View>
                  )}
                />

                {errors.confirmPassword &&
                  <Text style={[styles.error, { color: colors.error }]}>{errors.confirmPassword.message}</Text>
                }

                <TouchableOpacity activeOpacity={0.8} style={[styles.button, { backgroundColor: colors.primary }]} onPress={handleSubmit(submitHandler)}>
                  <Text style={[styles.buttonText, { color: colors.buttonText }]}>{isSubmitting ? `${t('creatingAccount')}...` : `${t('createAccount')}`}</Text>
                </TouchableOpacity>

                <View style={styles.linkCtn}>
                  <Text style={[styles.linkText, { color: colors.muted }]}>{`${t('youHaveAnAccount')}?`}</Text>
                  <Pressable onPress={() => goToLoginHandler()}>
                    <Text style={[styles.link, { color: colors.primary }]}> {t('login')}</Text>
                  </Pressable>
                </View>

              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      }
    </>
  );
}


export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: '100%',

  },
  content: {
    flexGrow: 1,
    paddingLeft: 22,
    paddingRight: 22,
  },
  heading: {
    fontSize: 27,
    fontWeight: 800,
    marginBottom: 15
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8
  },
  input: {
    flex: 1,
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
    marginBottom: 8,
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
  titleCtn: {
    alignItems: 'center',
    marginBottom: 34
  },
  title: {
    fontSize: 23,
    fontWeight: '900'
  },
  link: {
    fontWeight: '700'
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
  bookIcon: {
    width: 120,
    height: 120
  },
  image: {
    width: "100%",
    height: '100%'
  }
});
