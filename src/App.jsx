import { GestureHandlerRootView } from 'react-native-gesture-handler';

import RootNavigator from './navigation/RootNavigator.jsx';
import AuthProvider from './contexts/auth/AuthContext.jsx';
import UserSettingsProvider from './contexts/user/UserSettingsContext.jsx';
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

