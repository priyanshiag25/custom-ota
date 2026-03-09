import React, {useEffect, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import Home from './src/screens/Home';
import Profile from './src/screens/Profile';
import SplashScreen from './src/SplashScreen';
import HomeTab from './src/asset/icon/Home';
import ProfileIcon from './src/asset/icon/Profile';
import {
  checkUpdateApplied,
  clearCrashMarker,
  clearUpdateAppliedMarker,
  downloadUpdate,
  hasUpdateInStaging,
  isUpdateAvailable,
  promoteStagingToLive,
  setCrashMarker,
} from './src/downloadUpload';
import {InteractionManager} from 'react-native';
import UpdateModal from './src/UpdateModal';
import RNRestart from 'react-native-restart';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const tabIcon = (TabBarIcon?: any) => {
  return ({color, size}: {color: string; size: number}) => {
    switch (TabBarIcon) {
      case 'HomeTab':
        return <HomeTab fill={color} width={size} height={size} />;
      case 'Profile':
        return <ProfileIcon fill={color} width={44} height={44} />;
      default:
        return <HomeTab fill={color} width={size} height={size} />;
    }
  };
};

function Tabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen
        name="Home"
        component={Home}
        options={{
          tabBarIcon: tabIcon('HomeTab'),
          unmountOnBlur: true,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={Profile}
        options={{
          tabBarIcon: tabIcon('Profile'),
          unmountOnBlur: true,
        }}
      />
    </Tab.Navigator>
  );
}

function App(): React.JSX.Element {
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const setupCrashHandling = async () => {
      await setCrashMarker();
      InteractionManager.runAfterInteractions(() => {
        clearCrashMarker();
      });
    };
    const initUpdate = async () => {
      try {
        const applied = await checkUpdateApplied();
        if (applied) {
          // ✅ Don't re-show modal, just clear marker and exit
          await clearUpdateAppliedMarker();
        }
        if (await isUpdateAvailable()) {
          setIsDownloading(true);
          setShowUpdateModal(true);
          await downloadUpdate(p => setProgress(p));
          setIsDownloading(false);
          const hasUpdate = await hasUpdateInStaging();

          if (hasUpdate) {
            setShowUpdateModal(true);
          } else {
            setShowUpdateModal(false);
          }
        } else {
          setIsDownloading(false);
          setShowUpdateModal(false);
        }
      } catch (e) {
        console.error('Error during update:', e);
      }
    };
    setupCrashHandling();
    InteractionManager.runAfterInteractions(() => {
      setTimeout(initUpdate, 500);
    });
  }, []);
  const handleRestart = async () => {
    await promoteStagingToLive();
    setTimeout(() => {
      RNRestart.Restart();
      setShowUpdateModal(false);
      setIsDownloading(false);
      setProgress(0);
    }, 1000);
  };
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Tabs" component={Tabs} />
      </Stack.Navigator>
      <UpdateModal
        visible={showUpdateModal}
        loading={isDownloading}
        onRestart={handleRestart}
        progress={progress}
      />
    </NavigationContainer>
  );
}

export default App;
