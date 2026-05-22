import { NavigationContainer } from "@react-navigation/native";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import RootStack from "./app/(tabs)/index";
import { syncPushNotificationToken } from "./src/services/pushNotificationService";

export default function App() {
    useEffect(() => {
        void syncPushNotificationToken();
    }, []);

    return (
        <SafeAreaProvider>
            <NavigationContainer>
                <RootStack />
            </NavigationContainer>
        </SafeAreaProvider>
    );
}