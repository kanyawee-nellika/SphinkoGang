import { useEffect } from "react";
import { ScrollView, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import DailyFeedingCard from "@/components/feeding/DailyFeedingCard";
import CatSection from "@/components/home/CatSection";
import FeedingSummary from "@/components/home/FeedingSummary";
import HomeHeader from "@/components/home/HomeHeader";
import WelcomeCard from "@/components/home/WelcomeCard";

import { useHomeData } from "@/hooks/useHomeData";
import { testSupabaseConnection } from "@/utils/testSupabase";

export default function HomeScreen() {
  const { cats, feedingPlan, feedingError, feedingProgress } = useHomeData();

  useEffect(() => {
    testSupabaseConnection();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF9F5" }}>
      <StatusBar barStyle="dark-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <HomeHeader />
        <WelcomeCard />
        <CatSection cats={cats} />
        <FeedingSummary morningCompleted={feedingProgress.morningCompleted} eveningCompleted={feedingProgress.eveningCompleted} />
        <DailyFeedingCard plan={feedingPlan} error={feedingError} />
      </ScrollView>
    </SafeAreaView>
  );
}
