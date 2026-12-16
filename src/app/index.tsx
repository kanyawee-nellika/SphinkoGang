import { ScrollView, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import DailyFeedingCard from "@/components/feeding/DailyFeedingCard";
import FeatureMenu from "@/components/home/FeatureMenu";
import FeedingSummary from "@/components/home/FeedingSummary";
import { useHomeData } from "@/hooks/useHomeData";

export default function HomeScreen() {
  const { cats, feedingPlan, feedingError, feedingProgress } = useHomeData();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF9F5" }}>
      <StatusBar barStyle="dark-content" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <FeatureMenu />
        <FeedingSummary morningCompleted={feedingProgress.morningCompleted} eveningCompleted={feedingProgress.eveningCompleted} />
        <DailyFeedingCard plan={feedingPlan} error={feedingError} />
      </ScrollView>
    </SafeAreaView>
  );
}
