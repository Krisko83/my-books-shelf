import RootNavigator from './navigation/RootNavigator.jsx';
import AuthProvider from './contexts/auth/AuthContext.jsx';
import UserSettingsProvider from './contexts/auth/UserSettingsContext.jsx';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import './localization/i18n.js';

export default function App() {


  return (
    <>
      <GestureHandlerRootView>
        <UserSettingsProvider> 
          <AuthProvider>
            <RootNavigator />
          </AuthProvider>
        </UserSettingsProvider>
      </GestureHandlerRootView>
    </>
  );
}

