import { useState } from "react";
import RegisterScreen from "./screens/RegisterScreen";
import LoginScreen from "./screens/loginScreen";
import { View, Text } from "react-native";

export default function App() {
  const [screen, setScreen] = useState("register");

  if (screen === "register") {
    return <RegisterScreen goToLogin={() => setScreen("login")} />;
  }

  if (screen === "login") {
    return <LoginScreen goToHome={() => setScreen("home")} />;
  }

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 20 }}>
        Welcome! You are logged in 🎉
         Welcome! You are logged in 🎉
      </Text>
    </View>
  );
}
