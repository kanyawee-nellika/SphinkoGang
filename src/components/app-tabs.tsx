import { NativeTabs } from "expo-router/native-tabs";
import { useColorScheme } from "react-native";

import { Colors } from "@/constants/theme";

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === "dark" ? "dark" : "light"];

  return (
    <NativeTabs backgroundColor={colors.background} indicatorColor={colors.backgroundElement} labelStyle={{ selected: { color: colors.text } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={require("../../assets/images/tabIcons/home.png")} renderingMode="template" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="feeding">
        <NativeTabs.Trigger.Label>Feeding</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="fork.knife" renderingMode="template" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>Explore</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={require("../../assets/images/tabIcons/explore.png")} renderingMode="template" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="history" hidden />
      <NativeTabs.Trigger name="events" hidden />
      <NativeTabs.Trigger name="weight" hidden />
      <NativeTabs.Trigger name="wet-food-shopping" hidden />
      <NativeTabs.Trigger name="vetVisits" hidden />
      <NativeTabs.Trigger name="feedingPlan" hidden />
      <NativeTabs.Trigger name="catHistory" hidden />
    </NativeTabs>
  );
}
