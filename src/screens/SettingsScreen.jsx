import { View, Text, ScrollView, StatusBar, StyleSheet, Switch } from 'react-native';
import { colors } from '../../theme.js';
import Header from '../components/Header.jsx';
import { useTranslation } from 'react-i18next';
import { use, useEffect, useState } from 'react';
import { UserSettingsContext } from '../contexts/auth/UserSettingsContext.js';
import { Picker } from '@react-native-picker/picker';
import * as Haptics from 'expo-haptics';


export default function SettingsScreen() {

  const { t } = useTranslation();
  const { settings, saveSettings } = use(UserSettingsContext);


  const [userSettings, setUserSettings] = useState(settings);


  const toggleSwitch = async (name) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)

    const updatedData = {
      ...userSettings,
      [name]: !userSettings[name]
    }
    setUserSettings(updatedData)
    saveSettings(updatedData)
  }


  const changeLanguageHandler = async (value) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    const updatedData = {
      ...userSettings,
      language: value
    }

    setUserSettings(updatedData)
    saveSettings(updatedData)
  }


  return (
    <>
      <Header screenName={`${t('settings')}`} />
      <View style={styles.screen}>

        <ScrollView contentContainerStyle={styles.content}>

          <View style={styles.card}>
            <View style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.border }}>

              <Text style={{ width: 38, fontSize: 20, color: colors.primary }}>🕭</Text>
              <Text style={{ color: colors.text, fontSize: 18, fontWeight: '600', flex: 1 }}>{t('notifications')}</Text>

              <Switch
                trackColor={{ false: colors.muted, true: colors.primary }}
                thumbColor={userSettings ? colors.surface : colors.softPurple}
                onValueChange={() => toggleSwitch('notifications')}
                value={userSettings.notifications}
              />

            </View>

          </View>

          <View style={styles.card}>
            <View style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.border }}>

              <Text style={{ width: 38, fontSize: 20, color: colors.primary }}>⚫</Text>
              <Text style={{ color: colors.text, fontSize: 18, fontWeight: '600', flex: 1 }}>{t('darkMode')}</Text>

              <Switch
                trackColor={{ false: colors.muted, true: colors.primary }}
                thumbColor={userSettings ? colors.surface : colors.softPurple}
                onValueChange={() => toggleSwitch('darkMode')}
                value={userSettings.darkMode}
              />

            </View>

          </View>


          <View style={styles.card}>
            <View style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.border }}>

              <Text style={{ width: 38, fontSize: 20, color: colors.primary }}>🗣</Text>
              <Text style={{ color: colors.text, fontSize: 18, fontWeight: '600', flex: 1 }}>{t('language')}</Text>

              <View style={styles.pickerContainer}>

                <Picker
                  selectedValue={userSettings.language}
                  onValueChange={(value) => changeLanguageHandler(value)}
                  style={styles.picker}
                >

                  <Picker.Item label='English' value='en' />
                  <Picker.Item label='Български' value='bg' />
                </Picker>
              </View>

            </View>

          </View>

        </ScrollView>
      </View>
    </>
  );
}

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    width: '100%'
  },
  content: {
    padding: 22,
    paddingBottom: 36,
    gap: 10
  },
  heading: {
    color: colors.text,
    fontSize: 27,
    fontWeight: '800'
  },
  label: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8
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
  outlineButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700'
  },
  card: {
    height: 60,
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pickerContainer: {
    height: 55,
    width: '50%',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 0,
  },

  picker: {
    height: 60,
    width: '100%',
    color: colors.picker,
    marginTop: -2,
  },
});
