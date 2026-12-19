import { Alert, Platform } from "react-native";

// Asks the user to confirm, then runs onConfirm if they agree.
// Alert.alert does nothing on web, so window.confirm is used there.
export function confirmAction(title: string, message: string, confirmText: string, onConfirm: () => void) {
  if (Platform.OS === "web") {
    if (window.confirm(`${title}\n\n${message}`)) {
      onConfirm();
    }

    return;
  }

  Alert.alert(title, message, [
    { text: "Cancel", style: "cancel" },
    { text: confirmText, onPress: onConfirm },
  ]);
}
