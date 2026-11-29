import { View, Text, TextInput, ScrollView, Image, StyleSheet, Pressable, KeyboardAvoidingView, Alert, RefreshControl, TouchableOpacity, Keyboard } from 'react-native';
// import { colors } from '../../theme.js';
import { CountryPicker } from 'react-native-country-picker-modal';
import { useForm, Controller } from 'react-hook-form';
import { use, useEffect, useRef, useState } from 'react';
import { uuid } from 'expo';
import { userApi } from '../api';
import { useAuthContext } from '../contexts/auth/AuthContext.js';
import { File } from 'expo-file-system';
import ActivityItem from '../components/ActivityItem.jsx';
import useImageUrl from '../hooks/useImageUrl.js';
import * as Haptics from 'expo-haptics';
import Header from '../components/Header.jsx';
import { useTranslation } from 'react-i18next';
import { UserSettingsContext } from '../contexts/auth/UserSettingsContext.js';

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
    const { colors } = use(UserSettingsContext);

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
            <KeyboardAvoidingView style={[styles.screen, { backgroundColor: colors.background }]} behavior='padding'>
                <View onFocus={handleFirstFocus}>
                    <ScrollView
                        ref={scrollViewRef}
                        contentContainerStyle={styles.content}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshHandler} />}
                    >

                        <View style={{ paddingBottom: 30 }}>


                            <View style={styles.imageContainer}>
                                <View style={[styles.imageWrapper, { borderColor: colors.primary }]}>
                                    <Image
                                        source={{
                                            uri: image
                                        }}
                                        style={styles.profileImage}
                                    />
                                </View>

                                <Pressable style={[styles.cameraButton, { backgroundColor: colors.primary, borderColor: colors.background }]} onPress={takePhoto}>
                                    <Text style={styles.cameraIcon}>📷</Text>
                                </Pressable>

                            </View>
                            <View style={{ marginTop: 10, alignItems: 'center' }} >
                                <TouchableOpacity activeOpacity={0.8} style={[styles.imagePickerBtn, { backgroundColor: colors.primary }]} onPress={pickImage} >
                                    <Text style={{ color: 'white' }} >{t('uploadFromGallery')}</Text>
                                    <Text>🖼️</Text>
                                </TouchableOpacity>
                            </View>
                        </View>


                        <View style={[styles.field, { borderColor: colors.border, backgroundColor: colors.disabledFiels }]}>
                            <Text style={[styles.fieldIcon, { color: colors.primary }]}>✉</Text>

                            <View style={styles.inputContainer}>
                                <Text style={[styles.label, { color: colors.muted }]}>{t('email')}</Text>
                                <TextInput
                                    style={[styles.input, { color: colors.text }]}
                                    value={user.email}
                                    editable={false}
                                />
                            </View>

                            <Text style={styles.lockIcon}>🔒</Text>
                        </View>


                        <View style={[styles.field, { borderColor: colors.border, backgroundColor: colors.surface }]} >
                            <Text style={[styles.fieldIcon, { color: colors.primary }]}>♟</Text>

                            <View style={styles.inputContainer}>
                                <Text style={[styles.label, { color: colors.muted }]}>{t('fullName')}</Text>
                                <Controller
                                    control={control}
                                    name='fullName'
                                    render={({ field: { value, onChange } }) => (
                                        <TextInput
                                            ref={fullNameInputRef}
                                            value={value}
                                            onChangeText={onChange}
                                            style={[styles.input, { color: colors.text }]}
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

                        <View style={[styles.field, { borderColor: colors.border, backgroundColor: colors.surface }]} >
                            <Text style={[styles.fieldIcon, { color: colors.primary }]}>♟</Text>

                            <View style={styles.inputContainer}>
                                <Text style={[styles.label, { color: colors.muted }]}>{t('username')}</Text>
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
                                            style={[styles.input, { color: colors.text }]}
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

                        <View style={[styles.field, { borderColor: colors.border, backgroundColor: colors.surface }]} >
                            <Text style={[styles.fieldIcon, { color: colors.primary }]}>▦</Text>

                            <View style={styles.inputContainer}>
                                <Text style={[styles.label, { color: colors.muted }]}>{t('age')}</Text>
                                <Controller
                                    control={control}
                                    name='age'
                                    render={({ field: { value, onChange } }) => (
                                        <TextInput
                                            ref={ageInputRef}
                                            value={value}
                                            onChangeText={onChange}
                                            style={[styles.input, { color: colors.text }]}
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

                                <View style={[styles.field, { borderColor: colors.border, backgroundColor: colors.surface }]} >
                                    <Text style={[styles.fieldIcon, { color: colors.primary }]}>◎</Text>

                                    <View style={styles.inputContainer}>
                                        <Text style={[styles.label, { color: colors.muted }]}>{t('country')}</Text>
                                        <Text style={[styles.input, { color: colors.text }]}>{value.name}</Text>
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
                                    <Text style={[styles.arrow, { color: colors.primary }]}>⌄</Text>
                                </View>
                            )}
                        />

                        <View style={[styles.genderField, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                            <Text style={[styles.fieldIcon, { color: colors.primary }]}>⚥</Text>

                            <View style={styles.genderContainer}>
                                <Text style={[styles.genderLabel, { color: colors.muted }]}>{t('gender')}</Text>


                                <View style={styles.genderOptions}>
                                    <Controller
                                        control={control}
                                        name='gender'
                                        render={({ field: { value, onChange } }) => (
                                            <View style={styles.radioOption}>
                                                <Text style={[styles.radioText, { color: colors.text }]}>{t('male')}</Text>
                                                <Pressable
                                                    name='Male'
                                                    style={[styles.radioSelected, { backgroundColor: value === 'male' ? colors.primary : colors.border, backgroundColor: colors.primaryDark, borderColor: colors.border }]}
                                                    value={value}
                                                    onPress={() => onChange('male')}
                                                >
                                                </Pressable>

                                                <Text style={[styles.radioText, { color: colors.text }]}>{t('female')}</Text>
                                                <Pressable
                                                    name='Female'
                                                    style={[styles.radioSelected, { backgroundColor: value === 'female' ? colors.primary : colors.border, backgroundColor: colors.primaryDark, borderColor: colors.border }]}
                                                    value={value}
                                                    onPress={() => onChange('female')}
                                                >
                                                </Pressable>

                                                <Text style={[styles.radioText, { color: colors.text }]}>{t('other')}</Text>
                                                <Pressable
                                                    name='Other'
                                                    style={[styles.radioSelected, { backgroundColor: value === 'other' ? colors.primary : colors.border, backgroundColor: colors.primaryDark, borderColor: colors.border }]}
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


                        <TouchableOpacity activeOpacity={0.8} style={[styles.button, { backgroundColor: colors.primary }]} onPress={handleSubmit(submitHandler)}>
                            <Text style={[styles.buttonIcon, { color: colors.surface }]}>✎</Text>
                            <Text style={[styles.buttonText, { color: colors.surface }]}>{isSubmitting ? `${t('updating')}...` : `${t('updateProfile')}`}</Text>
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
        borderWidth: 3,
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
        borderRadius: 16,
        paddingHorizontal: 16,
        marginBottom: 14,
    },

    fieldIcon: {
        width: 42,
        fontSize: 24,
        fontWeight: '700',
    },
    inputContainer: {
        flex: 1,
        paddingVertical: 9,
    },
    label: {
        fontSize: 12,
        marginBottom: 3,
        fontWeight: '600',
    },
    input: {
        fontSize: 15,
        padding: 0,
        minHeight: 24,
    },
    lockIcon: {
        fontSize: 17,
        marginLeft: 8,
    },
    arrow: {
        fontSize: 25,
        marginLeft: 8,
    },
    genderField: {
        minHeight: 75,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 25,
    },
    genderContainer: {
        flex: 1,
    },
    genderLabel: {
        fontSize: 12,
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
    radioSelected: {
        width: 19,
        height: 19,
        borderRadius: 10,
        borderWidth: 4,
    },
    radioText: {
        fontSize: 12,
        fontWeight: '600',
    },
    button: {
        minHeight: 55,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        marginTop: 5,
    },
    buttonIcon: {
        fontSize: 22,
    },
    buttonText: {
        fontSize: 16,
        fontWeight: '800',
    },
    imagePickerBtn: {
        flexDirection: 'row',
        gap: 10,
        borderWidth: 1,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 15
    },
    error: {
        color: 'red',
        marginBottom: 12,
    },
});
