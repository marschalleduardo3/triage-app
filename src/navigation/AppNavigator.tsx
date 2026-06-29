import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
import SplashScreen from "../screens/auth/SplashScreen";

import HomeScreen from "../screens/app/HomeScreen";
import TriageScreen from "../screens/app/TriageScreen";
import LoadingAnalysisScreen from "../screens/app/LoadingAnalysisScreen";
import ClassificationResultScreen from "../screens/app/ClassificationResultScreen";
import ReclassificationScreen from "../screens/app/ReclassificationScreen";
import HistoryScreen from "../screens/app/HistoryScreen";

import { AuthStackParamList, AppStackParamList } from "../types/navigation";
import { useAuth } from "../context/AuthContext";
import TriageIdentificationScreen from "../screens/app/TriageIdentificationScreen";
import TriageChiefComplaintScreen from "../screens/app/TriageChiefComplaintScreen";
import TriageSeveritySignsScreen from "../screens/app/TriageSeveritySignsScreen";
import TriageVitalSignsScreen from "../screens/app/TriageVitalSignsScreen";
import TriageDetailsScreen from "../screens/app/TriageDetailsScreen";
import EditProfileScreen from "../screens/app/EditProfileScreen";
import ShiftHistoryScreen from "../screens/app/ShiftHistoryScreen";

const AuthStack = createStackNavigator<AuthStackParamList>();
const AppStack = createStackNavigator<AppStackParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Splash" component={SplashScreen} />
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function AppNavigator() {
  return (
    <AppStack.Navigator screenOptions={{ headerShown: false }}>
      <AppStack.Screen name="Home" component={HomeScreen} />
      <AppStack.Screen
        name="TriageIdentification"
        component={TriageIdentificationScreen}
      />

      <AppStack.Screen
        name="TriageChiefComplaint"
        component={TriageChiefComplaintScreen}
      />

      <AppStack.Screen
        name="TriageSeveritySigns"
        component={TriageSeveritySignsScreen}
      />

      <AppStack.Screen
        name="TriageVitalSigns"
        component={TriageVitalSignsScreen}
      />
      <AppStack.Screen
        name="LoadingAnalysis"
        component={LoadingAnalysisScreen}
      />
      <AppStack.Screen
        name="ClassificationResult"
        component={ClassificationResultScreen}
      />
      <AppStack.Screen
        name="Reclassification"
        component={ReclassificationScreen}
      />
      <AppStack.Screen name="History" component={HistoryScreen} />
      <AppStack.Screen name="TriageDetails" component={TriageDetailsScreen} />
      <AppStack.Screen name="EditProfile" component={EditProfileScreen} />
      <AppStack.Screen name="ShiftHistory" component={ShiftHistoryScreen} />
    </AppStack.Navigator>
  );
}

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#1565C0" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
