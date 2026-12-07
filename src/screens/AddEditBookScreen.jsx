import { View, Text, ScrollView, StyleSheet, KeyboardAvoidingView, Image, RefreshControl, TouchableOpacity, Keyboard } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { Picker } from '@react-native-picker/picker';
import { useEffect, useRef, useState } from 'react';
import { File } from 'expo-file-system';
import { uuid } from 'expo'
import { useTranslation } from 'react-i18next';
import { toast } from 'react-native-toastify-expo';
import * as Haptics from 'expo-haptics';

import { bookApi, userApi } from '../api';
import { useUserSettingsContext } from '../contexts/user/UserSettingsContext.js';
import ActivityItem from '../components/ActivityItem.jsx';
import useImageUrl from '../hooks/useImageUrl.js';
import Header from '../components/Header.jsx';

import RadioButton from '../components/RadioButton.jsx';
import InputController from '../components/InputController.jsx';
import StarRating from '../components/StarRating.jsx';
import { useAuthContext } from '../contexts/auth/AuthContext.js';
import useMapping from '../hooks/useMapping.js';


export default function AddEditBookScreen({ navigation, route }) {
  const { handleSubmit, control, setValues, reset, clearErrors, formState: { errors, isSubmitting } } = useForm({
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      title: '',
      author: '',
      description: '',
      genre: '',
      status: '',
      rating: 0,
      imageUrl: null
    }
  })
  const { imageUri, setImageUri, imageUrl, setImageUrl, takePhoto, pickImage } = useImageUrl();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefershing] = useState(false);
  const inputPath = route.params?.inputPath;
  const { bookId } = inputPath === 'Edit' && route.params;
  const scrollViewRef = useRef(null);
  const titleInputRef = useRef(null);
  const authorInputRef = useRef(null);
  const descriptionInputRef = useRef(null);
  const { t } = useTranslation();
  const { colors } = useUserSettingsContext()
  const { genreToBg } = useMapping()
  const { user } = useAuthContext()

  useEffect(() => {
    if (bookId) {
      setLoading(true)
      bookApi.getBookById(bookId)
        .then(data => {
          setValues(data[0])
          setImageUrl(data[0].imageUrl)
        })
        .catch(err => toast.error(err.message))
        .finally(() => setLoading(false))
    }
  }, [bookId]);


  useEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
      clearErrors()
      reset();
      setImageUri(null)
    });

    return unsubscribe;
  }, [navigation]);


  const refreshHandler = async () => {
    setRefershing(true);

    try {
      clearErrors();

      if (inputPath === 'Edit') {
        const result = await bookApi.getBookById(bookId);

        setValues(result[0])
        setImageUrl(result[0].imageUrl)
      } else {
        setImageUri(null)
        reset()
      }
    } catch (err) {

      toast.error(err.message)
    } finally {
      setRefershing(false)
    }
  }


  const submitHandler = async (data) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
    Keyboard.dismiss();

    try {
      setLoading(true);

      let photo = imageUrl;

      if (imageUri) {
        try {
          const file = new File(imageUri)
          const arrayBuffer = await file.arrayBuffer()

          const fileName = `${uuid.v4()}.jpg`
          await userApi.uploadBookImage(fileName, arrayBuffer);

          photo = `https://jekwxfohagnknpkqdgdo.supabase.co/storage/v1/object/public/books/${fileName}`;


          setImageUrl(photo);

        } catch (err) {
          toast.error(err.message)
        }
      }

      const bookData = {
        ...data,
        genreBg: genreToBg[data.genre],
        imageUrl: photo, 
      }

      let successfulMessage = '';

      if (inputPath === 'Edit') {
        await bookApi.updateBook(bookId, bookData, user.id);

        successfulMessage = `${t('bookIsUpdatedSuccessfully')}!`
      } else {

        await bookApi.createBook(bookData);
        successfulMessage = `${t('bookIsSuccessfullyCreated')}!`
      }

      navigation.goBack();

      setImageUri(null)
      setImageUrl(null)
      toast.success(successfulMessage)
      reset()
    } catch (err) {
 
      toast.error(err.message)
    } finally {
      setLoading(false)
    }

  }


  const handleFirstFocus = () => {
    titleInputRef.current?.measureLayout(
      scrollViewRef.current,
      (x, y) => {
        scrollViewRef.current?.scrollTo({
          y: y,
          animated: true
        });
      },
    );
  };

  const image = imageUri
    ? imageUri
    : imageUrl
      ? imageUrl
      : null;



  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior='padding'>
        <Header screenName={inputPath === 'Edit' ? `${t('editBook')}` : `${t('addBook')}`} />

        {loading
          ? <ActivityItem />
          :
          <View onFocus={handleFirstFocus}>
            <ScrollView
              ref={scrollViewRef}
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
            >

              <View style={[styles.imageContainer, { backgroundColor: colors.muted }]}>

                {image ?
                  <View style={styles.imageWrapper}>
                    <Image
                      source={{
                        uri: image
                      }}
                      style={styles.profileImage}
                    />
                  </View>
                  : <Text style={[styles.cameraButton, { borderColor: colors.background }]}>📷</Text>
                }

              </View>

              <View style={styles.imageBtnsContainer}>

                <TouchableOpacity activeOpacity={0.8} style={[styles.imagePickerBtn, { backgroundColor: colors.primary }]} onPress={takePhoto}>
                  <Text>📷</Text>
                  <Text style={[styles.imageBtn, { color: colors.buttonText }]} >{t('photo')}</Text>
                </TouchableOpacity>


                <TouchableOpacity activeOpacity={0.8} style={[styles.imagePickerBtn, { backgroundColor: colors.primary }]} onPress={pickImage}>
                  <Text>🖼️</Text>
                  <Text style={[styles.imageBtn, { color: colors.buttonText }]} >{t('gallery')}</Text>
                </TouchableOpacity>

              </View>


              <Text style={[styles.label, { color: colors.text }]}>{t('title')}</Text>
              <InputController
                ref={titleInputRef}
                name='title'
                control={control}
                rules={{
                  required: `${t('titleIsRequired')}!`,
                  minLength: {
                    value: 3,
                    message: `${t('titleShouldAtLeast3charactersLong')}!`
                  },
                  maxLength: {
                    value: 50,
                    message: `${t('titleShouldBeLessThenOrEqualTo50Characterslong')}!`
                  }
                }}
                placeholder={t('title')}
                handleSubmit={() => authorInputRef.current?.focus()}
              />

              {errors.title &&
                <Text style={[styles.error, { color: colors.redText }]}>{errors.title.message}</Text>
              }


              <Text style={[styles.label, { color: colors.text }]}>{t('author')}</Text>
              <InputController
                ref={authorInputRef}
                name='author'
                control={control}
                rules={{
                  required: `${t('authorNameIsRequired')}!`,
                  minLength: {
                    value: 5,
                    message: `${t('authorNameShouldBeAtLeast5Characterslong')}!`
                  },
                  maxLength: {
                    value: 30,
                    message: `${t('authorNameShouldBeLessThenOrEqualTo30Charactera')}!`
                  }
                }}
                placeholder={t('enterAuthorName')}
                handleSubmit={() => descriptionInputRef.current?.focus()}
              />

              {errors.author &&
                <Text style={[styles.error, { color: colors.redText }]}>{errors.author.message}</Text>
              }


              <Text style={[styles.label, { color: colors.text }]}>{t('description')}</Text>
              <InputController
                ref={descriptionInputRef}
                control={control}
                name='description'
                rules={{
                  required: `${t('descriptionIsRequired')}!`,
                  minLength: {
                    value: 10,
                    message: `${t('descriptionShouldBeAtLeast10CharactersLong')}!`
                  },
                  maxLength: {
                    value: 150,
                    message: `${t('descriptionShouldBeNoMoreThen150CharactersLong')}!`
                  }
                }}
                placeholder={t('writeAShortDescription')}
                handleSubmit={() => Keyboard.dismiss()}
              />

              {errors.description &&
                <Text style={[styles.error, { color: colors.redText }]}>{errors.description.message}</Text>
              }

              <View>
                <Text style={[styles.label, { color: colors.text }]}>{t('genre')}</Text>
                <Controller
                  control={control}
                  name='genre'
                  rules={{
                    validate: value => value !== '' || `${t('genreIsRequired')}!`
                  }}
                  render={({ field: { onChange, value } }) => (
                    <View>

                      <Picker
                        style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
                        onValueChange={onChange}
                        selectedValue={value}
                        submitBehavior="submit"
                      >
                        <Picker.Item label={`${t('chooseGenre')}...`} value='' />
                        <Picker.Item label={`${t('action')}`} value='action' />
                        <Picker.Item label={`${t('comedy')}`} value='comedy' />
                        <Picker.Item label={`${t('drama')}`} value='drama' />
                        <Picker.Item label={`${t('horror')}`} value='horror' />
                        <Picker.Item label={`${t('romance')}`} value='romance' />
                        <Picker.Item label={`${t('fantasy')}`} value='fantasy' />
                        <Picker.Item label={`${t('scienceFiction')}`} value='science-fiction' />
                        <Picker.Item label={`${t('mystery')}`} value='mystery' />
                        <Picker.Item label={`${t('crime')}`} value='crime' />
                        <Picker.Item label={`${t('other')}`} value='other' />
                      </Picker>
                    </View>

                  )}
                />


                {errors.genre &&
                  <Text style={[styles.error, { color: colors.redText }]}>{errors.genre.message}</Text>
                }
              </View>


              <Text style={[styles.label, { color: colors.text }]}>{t('readingStatus')}</Text>

              <Controller
                control={control}
                name='status'
                rules={{
                  required: `${t('readingStatusIsRequired')}!`,
                }}
                render={({ field: { onChange, value } }) => (
                  <View style={{ flexDirection: 'row', gap: 7, marginBottom: 20 }}>
                    <RadioButton
                      label={t('wantToRead')}
                      selected={value === 'want-to-read'}
                      onPress={async () => {
                        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                        onChange('want-to-read')
                      }}
                    />

                    <RadioButton
                      label={t('reading')}
                      selected={value === 'reading'}
                      onPress={async () => {
                        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                        onChange('reading')
                      }}
                    />

                    <RadioButton
                      label={t('read')}
                      selected={value === 'read'}
                      onPress={async () => {
                        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
                        onChange('read')
                      }}
                    />
                  </View>
                )}
              />

              {errors.status &&
                <Text style={[styles.error, { color: colors.redText }]}>{errors.status.message}</Text>
              }

              <Text style={[styles.label, { color: colors.text }]}>{t('yourRating')}</Text>

              <Controller
                control={control}
                name='rating'
                rules={{
                  validate: value => value > 0 || `${t('pleaseSelectARating')}!`
                }}
                render={({ field: { value, onChange } }) => (
                  <StarRating
                    onChange={onChange}
                    rating={value}
                  />
                )}
              />

              {errors.rating &&
                <Text style={[styles.error, { color: colors.redText }]}>{errors.rating.message}</Text>
              }

              <TouchableOpacity activeOpacity={0.8} style={[styles.button, { backgroundColor: colors.primary }]} onPress={handleSubmit(submitHandler)} disabled={isSubmitting}>
                <Text style={[styles.buttonText, { color: colors.buttonText }]}>{inputPath === 'Edit' ? `${t('edit')}` : `${t('save')}`} {t('book')}</Text>
              </TouchableOpacity>

            </ScrollView>
          </View>
        }

      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({

  screen: {
    flex: 1,
    width: '100%',
    paddingBottom: 60,
  },
  content: {
    padding: 22,
    paddingBottom: 300,

  },
  imageContainer: {
    height: 200,
    width: '100%',
    borderRadius: 13,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10
  },
  imageBtnsContainer: {
    marginTop: 10,
    alignItems: 'center',
    paddingBottom: 15,
    flexDirection: 'row',
    gap: 10
  },
  imageBtn: {
    fontSize: 18
  },
  imageWrapper: {
    width: '100%',
    height: '100%',
    borderWidth: 1,
    borderRadius: 13
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 13,
  },
  cameraButton: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 50
  },
  cameraIcon: {
    fontSize: 30,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8
  },
  input: {
    minHeight: 50,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 15,
    fontSize: 14,
    marginBottom: 17,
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
  imagePickerBtn: {
    flexDirection: 'row',
    gap: 10,
    width: '48%',
    borderWidth: 1,
    height: 50,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 15,
    justifyContent: 'space-between',
    alignItems: 'center'
  }
});