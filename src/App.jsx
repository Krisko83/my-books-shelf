import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { AuthContext } from './contexts/auth/AuthContext.js';
import RootNavigator from './navigation/RootNavigator.jsx';
import AuthNavigator from './navigation/AuthNavigator.jsx';
import AuthProvider from './contexts/auth/AuthContext.jsx';
import UserSettingsProvider from './contexts/auth/UserSettingsContext.jsx';
import './localization/i18n.js';



export default function App() {

  return (
    <>
      <StatusBar barStyle="auto" />
      <UserSettingsProvider>
        <NavigationContainer>
          <AuthProvider>

            <AuthContext.Consumer>
              {({ isAuthenticated }) =>
                isAuthenticated
                  ?
                  <RootNavigator />
                  :
                  <AuthNavigator />
              }
            </AuthContext.Consumer>

          </AuthProvider>
        </NavigationContainer>
      </UserSettingsProvider>
    </>
  );
}

