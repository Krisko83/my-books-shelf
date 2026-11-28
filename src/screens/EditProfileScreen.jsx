import { View, Text, TextInput, ScrollView, Image, StyleSheet, Pressable, KeyboardAvoidingView, Alert, RefreshControl, TouchableOpacity, Keyboard } from 'react-native';
import { colors } from '../../theme.js';
import { CountryPicker } from 'react-native-country-picker-modal';
import { useForm, Controller } from 'react-hook-form';
import { useEffect, useRef, useState } from 'react';
import { uuid } from 'expo';
import { userApi } from '../api';
import { useAuthContext } from '../contexts/auth/AuthContext.js';
import { File } from 'expo-file-system';
import ActivityItem from '../components/ActivityItem.jsx';
import useImageUrl from '../hooks/useImageUrl.js';
import * as Haptics from 'expo-haptics';
import Header from '../components/Header.jsx';
import { useTranslation } from 'react-i18next';

const defaultValues = {
    fullName: '',
    username: '',
    age: '',
    gender: '',
    country: {
        cca2: '',
        name: ''
    },
    imageUrl: ''
}

export default function EditProfileScreen({ navigation, route }) {
    const { imageUri, imageUrl, setImageUrl, takePhoto, pickImage } = useImageUrl();
    const [refreshing, setRefreshing] = useState(false);
    const { user } = useAuthContext()
    const [loading, setLoading] = useState(false);
    const userInfo = route.params;
    const fullNameInputRef = useRef(null);
    const usernameInputRef = useRef(null);
    const ageInputRef = useRef(null);
    const scrollViewRef = useRef(null);
    const { control, handleSubmit, setValues, formState: { isSubmitting, errors } } = useForm({ defaultValues });
    const { t } = useTranslation();

    const userData = {
        fullName: userInfo.fullName,
        username: userInfo.username,
        age: userInfo.age,
        country: {
            cca2: userInfo.country_cca2,
            name: userInfo.country_name
        },
        gender: userInfo.gender,
        imageUrl,
    }


    useEffect(() => {
        setRefreshing(true)
        setValues(userData)
        setRefreshing(false)
    }, []);

    if (loading) {
        return <ActivityItem />
    }

    const submitHandler = async (data) => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
        let imageUrl = userInfo.imageUrl;


        if (imageUri) {
            try {
                setLoading(true);
                const file = new File(imageUri)
                const arrayBuffer = await file.arrayBuffer()

                const fileName = `${uuid.v4()}.jpg`
                await userApi.uploadImage(fileName, arrayBuffer);

                imageUrl = `https://jekwxfohagnknpkqdgdo.supabase.co/storage/v1/object/public/avatars/${fileName}`;

                setImageUrl(imageUrl);

            } catch (err) {
                Alert.alert(err.message)
            } finally {
                setLoading(false)
            }
        }


        const userInputInfo = {
            fullName: data.fullName,
            username: data.username,
            gender: data.gender,
            age: data.age,
            country_name: data.country.name,
            country_cca2: data.country.cca2,
            imageUrl,
        }

        try {

            await userApi.updateUserInfo(user.id, userInputInfo)

            navigation.goBack();

        } catch (err) {
            Alert.alert(err.message)
        }
    };

    const refreshHandler = async () => {
        setValues(userData)
    }


    const handleFirstFocus = () => {
        fullNameInputRef.current?.measureLayout(
            scrollViewRef.current,
            (x, y) => {
                scrollViewRef.current?.scrollTo({
                    y: y - 30,
                    animated: true
                });
            },
        );
    };

    const image = imageUri
        ? imageUri
        : userInfo.imageUrl !== ''
            ? userInfo.imageUrl
            : null;

    return (
        <>
            <Header screenName={t('editProfile')} />
            <KeyboardAvoidingView style={styles.screen} behavior='padding'>
                <View onFocus={handleFirstFocus}>
                    <ScrollView
                        ref={scrollViewRef}
                        contentContainerStyle={styles.content}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
                    >

                        <View style={{ paddingBottom: 30 }}>


                            <View style={styles.imageContainer}>
                                <View style={styles.imageWrapper}>
                                    <Image
                                        source={{
                                            uri: image
                                        }}
                                        style={styles.profileImage}
                                    />
                                </View>

                                <Pressable style={styles.cameraButton} onPress={takePhoto}>
                                    <Text style={styles.cameraIcon}>📷</Text>
                                </Pressable>

                            </View>
                            <View style={{ marginTop: 10, alignItems: 'center' }} >
                                <TouchableOpacity activeOpacity={0.8} style={styles.imagePickerBtn} onPress={pickImage} >
                                    <Text style={{ color: 'white' }} >{t('uploadFromGallery')}</Text>
                                    <Text>🖼️</Text>
                                </TouchableOpacity>
                            </View>
                        </View>


                        <View style={[styles.field, styles.disabledField]}>
                            <Text style={styles.fieldIcon}>✉</Text>

                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>{t('email')}</Text>
                                <TextInput
                                    style={styles.input}
                                    value={user.email}
                                    editable={false}
                                />
                            </View>

                            <Text style={styles.lockIcon}>🔒</Text>
                        </View>


                        <View style={styles.field}>
                            <Text style={styles.fieldIcon}>♟</Text>

                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>{t('fullName')}</Text>
                                <Controller
                                    control={control}
                                    name='fullName'
                                    render={({ field: { value, onChange } }) => (
                                        <TextInput
                                            ref={fullNameInputRef}
                                            value={value}
                                            onChangeText={onChange}
                                            style={styles.input}
                                            placeholder='Full Name'
                                            keyboardType="default"
                                            submitBehavior='submit'
                                            returnKeyType='next'
                                            onSubmitEditing={() => usernameInputRef.current?.focus()}
                                        />
                                    )}
                                />

                            </View>
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.fieldIcon}>♟</Text>

                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>{t('username')}</Text>
                                <Controller
                                    control={control}
                                    name='username'
                                    rules={{
                                        maxLength: {
                                            value: 15,
                                            message: `${t('usernameMustBeNoMoreThen15CharactersLong!')}`
                                        }
                                    }}
                                    render={({ field: { value, onChange } }) => (
                                        <TextInput
                                            ref={usernameInputRef}
                                            value={value}
                                            onChangeText={onChange}
                                            style={styles.input}
                                            placeholder='Username'
                                            keyboardType="default"
                                            returnKeyType='next'
                                            onSubmitEditing={() => ageInputRef.current?.focus()}
                                        />
                                    )}
                                />


                            </View>
                        </View>
                        {errors.username &&
                            <Text style={styles.error}>{errors.username.message}</Text>
                        }


                        <View style={styles.field}>
                            <Text style={styles.fieldIcon}>▦</Text>

                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>{t('age')}</Text>
                                <Controller
                                    control={control}
                                    name='age'
                                    render={({ field: { value, onChange } }) => (
                                        <TextInput
                                            ref={ageInputRef}
                                            value={value}
                                            onChangeText={onChange}
                                            style={styles.input}
                                            placeholder="Enter your age"
                                            keyboardType="numeric"
                                            returnKeyType='next'
                                            onSubmitEditing={() => Keyboard.dismiss()}
                                        />

                                    )}
                                />
                            </View>
                        </View>


                        <Controller
                            control={control}
                            name='country'
                            render={({ field: { value, onChange } }) => (

                                <View style={styles.field} >
                                    <Text style={styles.fieldIcon}>◎</Text>

                                    <View style={styles.inputContainer}>
                                        <Text style={styles.label}>{t('country')}</Text>
                                        <Text style={styles.input}>{value.name}</Text>
                                    </View>

                                    <CountryPicker
                                        countryCode={value.cca2}
                                        withFilter
                                        withFlag
                                        onSelect={(selectedCountry) => {
                                            onChange({
                                                cca2: selectedCountry.cca2,
                                                name: selectedCountry.name
                                            })

                                        }}

                                    />
                                    <Text style={styles.arrow}>⌄</Text>
                                </View>
                            )}
                        />



                        <View style={styles.genderField}>
                            <Text style={styles.fieldIcon}>⚥</Text>

                            <View style={styles.genderContainer}>
                                <Text style={styles.genderLabel}>{t('gender')}</Text>


                                <View style={styles.genderOptions}>
                                    <Controller
                                        control={control}
                                        name='gender'
                                        render={({ field: { value, onChange } }) => (
                                            <View style={styles.radioOption}>
                                                <Text style={styles.radioText}>{t('male')}</Text>
                                                <Pressable
                                                    name='Male'
                                                    style={[styles.radioSelected, { backgroundColor: value === 'male' ? colors.primary : colors.border, }]}
                                                    value={value}
                                                    onPress={() => onChange('male')}
                                                >
                                                </Pressable>

                                                <Text style={styles.radioText}>{t('female')}</Text>
                                                <Pressable
                                                    name='Female'
                                                    style={[styles.radioSelected, { backgroundColor: value === 'female' ? colors.primary : colors.border, }]}
                                                    value={value}
                                                    onPress={() => onChange('female')}
                                                >
                                                </Pressable>

                                                <Text style={styles.radioText}>{t('other')}</Text>
                                                <Pressable
                                                    name='Other'
                                                    style={[styles.radioSelected, { backgroundColor: value === 'other' ? colors.primary : colors.border, }]}
                                                    value={value}
                                                    onPress={() => onChange('other')}
                                                >
                                                </Pressable>
                                            </View>
                                        )}
                                    />


                                </View>

                            </View>
                        </View>


                        <TouchableOpacity activeOpacity={0.8} style={styles.button} onPress={handleSubmit(submitHandler)}>
                            <Text style={styles.buttonIcon}>✎</Text>
                            <Text style={styles.buttonText}>{isSubmitting ? `${t('updating')}...` : `${t('updateProfile')}`}</Text>
                        </TouchableOpacity>

                    </ScrollView>
                </View>
            </KeyboardAvoidingView>
        </>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.background,
        marginBottom: 50
    },
    content: {
        paddingHorizontal: 20,
        paddingBottom: 35,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    back: {
        fontSize: 35,
        color: colors.text,
        width: 25,
    },
    headerTitle: {
        fontSize: 23,
        fontWeight: '800',
        color: colors.text,
    },
    imageContainer: {
        alignItems: 'center',
        marginBottom: 10,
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
    cameraButton: {
        position: 'absolute',
        right: '30%',
        bottom: 0,
        width: 45,
        height: 45,
        borderRadius: 25,
        backgroundColor: colors.primary,
        borderWidth: 3,
        borderColor: colors.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cameraIcon: {
        fontSize: 19,
    },
    field: {
        minHeight: 76,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        paddingHorizontal: 16,
        marginBottom: 14,
        backgroundColor: colors.surface,
    },
    disabledField: {
        backgroundColor: colors.disabledFiels,
    },
    fieldIcon: {
        width: 42,
        fontSize: 24,
        color: colors.primary,
        fontWeight: '700',
    },
    inputContainer: {
        flex: 1,
        paddingVertical: 9,
    },
    label: {
        fontSize: 12,
        color: colors.muted,
        marginBottom: 3,
        fontWeight: '600',
    },
    input: {
        fontSize: 15,
        color: colors.text,
        padding: 0,
        minHeight: 24,
    },
    lockIcon: {
        fontSize: 17,
        marginLeft: 8,
    },
    arrow: {
        fontSize: 25,
        color: colors.primary,
        marginLeft: 8,
    },
    genderField: {
        minHeight: 75,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 25,
        backgroundColor: colors.surface,
    },
    genderContainer: {
        flex: 1,
    },
    genderLabel: {
        fontSize: 12,
        color: colors.muted,
        marginBottom: 3,
        fontWeight: '600',
        marginBottom: 12,
    },
    genderOptions: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    radioOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 13,
    },
    radioCircle: {
        width: 19,
        height: 19,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: colors.muted,
    },
    radioSelected: {
        width: 19,
        height: 19,
        borderRadius: 10,
        backgroundColor: colors.primaryDark,
        borderWidth: 4,
        borderColor: colors.border,
    },
    radioText: {
        fontSize: 12,
        color: colors.text,
        fontWeight: '600',
    },
    button: {
        minHeight: 55,
        borderRadius: 16,
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        marginTop: 5,
    },
    buttonIcon: {
        color: colors.surface,
        fontSize: 22,
    },
    buttonText: {
        color: colors.surface,
        fontSize: 16,
        fontWeight: '800',
    },
    imagePickerBtn: {
        flexDirection: 'row',
        gap: 10,
        borderWidth: 1,
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: colors.primary,
        borderRadius: 15
    },
    error: {
        color: 'red',
        marginBottom: 12,
    },
});
