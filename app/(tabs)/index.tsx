import { createStackNavigator } from "@react-navigation/stack";
import Home from "../../src/screens/Home";
import SignUp from "../../src/screens/SignUp";
import Login from "../../src/screens/Login";
import { StackScreen } from "react-native-screens";

export type RootStackParamList = {
  Home: undefined;
  SignUp: undefined;
  Login: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function RootStack() {
  return (

    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{ headerShown: false }}
    >  
      <Stack.Screen
        name="Home"
        component={ Home }
      />
      <Stack.Screen
        name="SignUp"
        component={ SignUp }
      />
      <Stack.Screen
        name="Login"
        component={ Login }
      />
    </Stack.Navigator>
    
  );
}