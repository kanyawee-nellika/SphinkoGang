import { TabList, TabListProps, Tabs, TabSlot, TabTrigger, TabTriggerSlotProps } from "expo-router/ui";
import { SymbolView } from "expo-symbols";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Colors } from "@/constants/theme";

import { ThemedText } from "./themed-text";
import { ThemedView } from "./themed-view";

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />

      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="home" href="/" asChild>
            <TabButton>Home</TabButton>
          </TabTrigger>

          <TabTrigger name="feeding" href="/feeding" asChild>
            <TabButton>Feeding</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
      <TabList style={{ display: "none" }}>
        <TabTrigger name="history" href="/history" />
      </TabList>
      <TabList style={{ display: "none" }}>
        <TabTrigger name="events" href="/events" />
      </TabList>
      <TabList style={{ display: "none" }}>
        <TabTrigger name="weight" href="/weight" />
      </TabList>
      <TabList style={{ display: "none" }}>
        <TabTrigger name="wet-food-shopping" href="/wetFoodShopping" />
      </TabList>
      <TabList style={{ display: "none" }}>
        <TabTrigger name="vetVisits" href="/vetVisits" />
      </TabList>
      <TabList style={{ display: "none" }}>
        <TabTrigger name="feedingPlan" href="/feedingPlan" />
      </TabList>
      <TabList style={{ display: "none" }}>
        <TabTrigger name="catHistory" href="/catHistory" />
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, "ref"> & Pick<ComponentProps<typeof Pressable>, "ref">;

export function TabButton({ children, isFocused, ...props }: TabButtonProps) {
  let icon: "house.fill" | "fork.knife" | "square.grid.2x2.fill";

  if (children === "Home") {
    icon = "house.fill";
  } else if (children === "Feeding") {
    icon = "fork.knife";
  } else {
    icon = "square.grid.2x2.fill";
  }

  return (
    <Pressable {...props} style={({ pressed }) => [styles.tabButton, pressed && styles.pressed]}>
      <View style={styles.tabContent}>
        <SymbolView name={icon} size={21} tintColor={isFocused ? Colors.light.text : Colors.light.textSecondary} />

        <ThemedText type="small" themeColor={isFocused ? "text" : "textSecondary"}>
          {children}
        </ThemedText>
      </View>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  return (
    <View {...props} style={styles.tabListContainer}>
      <ThemedView type="backgroundElement" style={styles.innerContainer}>
        {props.children}
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: "absolute",
    bottom: 12,
    left: 0,
    width: "100%",
    paddingHorizontal: 16,
    alignItems: "center",
  },

  innerContainer: {
    width: "100%",
    maxWidth: 520,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 24,
  },

  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
  },

  tabContent: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },

  pressed: {
    opacity: 0.6,
  },
});
