import { StatusBar } from 'react-native';
import RootNavigator from './navigation/RootNavigator.jsx';
import AuthProvider from './contexts/auth/AuthContext.jsx';
import UserSettingsProvider from './contexts/auth/UserSettingsContext.jsx';
import './localization/i18n.js';




export default function App() {


  return (
    <>
      <UserSettingsProvider>
        {/* <StatusBar barStyle="auto" /> */}
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </UserSettingsProvider>
    </>
  );
}

