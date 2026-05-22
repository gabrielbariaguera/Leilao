import { createStackNavigator } from "@react-navigation/stack";
import AppTabs from "../../src/screens/AppTabs";
import AuctionDetails from "../../src/screens/AuctionDetails";
import CreateAuction from "../../src/screens/CreateAuction";
import Home from "../../src/screens/Home";
import Login from "../../src/screens/Login";
import Notifications from "../../src/screens/Notifications";
import SignUp from "../../src/screens/SignUp";

export type RootStackParamList = {
  Home: undefined;
  SignUp: undefined;
  Login: undefined;
  AppTabs: undefined;
  CreateAuction:
    | {
        product?: {
          id?: string;
          ownerId?: string;
          title: string;
          description: string;
          minimalValue: number;
          expireDate: string;
          photos: string[];
        };
      }
    | undefined;
  AuctionDetails: { productId: string };
  Notifications: undefined;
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
      <Stack.Screen
        name="AppTabs"
        component={ AppTabs }
      />
      <Stack.Screen
        name="CreateAuction"
        component={ CreateAuction }
      />
      <Stack.Screen
        name="AuctionDetails"
        component={ AuctionDetails }
      />
      <Stack.Screen
        name="Notifications"
        component={ Notifications }
      />
    </Stack.Navigator>
    
  );
}