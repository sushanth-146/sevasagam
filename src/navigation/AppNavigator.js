import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/SplashScreen';
import LanguageSelect from '../screens/LanguageSelect';
import PhoneAuthScreen from '../screens/PhoneAuthScreen';
import OtpVerified from '../screens/OtpVerified';
import OtpVerify from '../screens/OtpVerify';
import MemberRegistration from '../screens/MemberRegistration';
import JobScreen from '../screens/JobScreen';
import Donate from '../screens/Donate';
import Profile from '../screens/Profile';
import LivePrograms from '../screens/LivePrograms';
import Tutorial from '../screens/Tutorial';
import YouTubePlayer from '../screens/YouTubePlayer';
import StoryDetails from '../screens/StoryDetails';
import CalendarDetails from '../screens/CalendarDetails';
import Services from '../screens/Services';


import Dashboard from '../screens/Dashboard';
import Stories from '../screens/Stories';
import TopStories from '../screens/TopStories';
import EditProfile from '../screens/Editprofile';
import EditProfileLoading from '../screens/EditProfileLoading';
import { initDatabase } from '../database/app.db';
import BhajanScreen from '../screens/BhajanScreen';
import { colors } from '../theme/colors';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  useEffect(() => {
    initDatabase().catch(() => {});
  }, []);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'none',
        contentStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="LanguageSelect" component={LanguageSelect} />
      <Stack.Screen name="PhoneAuthScreen" component={PhoneAuthScreen} />
      <Stack.Screen name="OtpVerify" component={OtpVerify} />
      <Stack.Screen name="OtpVerified" component={OtpVerified} />
      <Stack.Screen name="Dashboard" component={Dashboard} />
      <Stack.Screen name="MemberRegistration" component={MemberRegistration} />
      <Stack.Screen name="Edit Profile Loading" component={EditProfileLoading} />
      <Stack.Screen name="Edit Profile" component={EditProfile} />
      <Stack.Screen name="JobScreen" component={JobScreen} />
      <Stack.Screen name="Donate" component={Donate} />
      <Stack.Screen name="Profile" component={Profile} />
      <Stack.Screen name="LivePrograms" component={LivePrograms} />
      <Stack.Screen name="Tutorial" component={Tutorial} />
      <Stack.Screen name="YouTubePlayer" component={YouTubePlayer} />
      <Stack.Screen name="Services" component={Services} />
      <Stack.Screen name="Stories" component={Stories} />
      <Stack.Screen name="TopStories" component={TopStories} />
      <Stack.Screen name="StoryDetails" component={StoryDetails} />
      <Stack.Screen name="CalendarDetails" component={CalendarDetails} />
      <Stack.Screen name='Bhajan' component={BhajanScreen}/>
     
    </Stack.Navigator>
  );
}
