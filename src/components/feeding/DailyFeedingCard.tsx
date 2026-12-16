
import type { getDailyFeedingPlan } from '@/database/feedingQueries';
import { StyleSheet, Text, View } from 'react-native';

type DailyFeedingPlan = Awaited<
  ReturnType<typeof getDailyFeedingPlan>
>;

type DailyFeedingCardProps = {
  plan: DailyFeedingPlan | null;
  error: string | null;
};

export default function DailyFeedingCard({
  plan,
  error,
}: DailyFeedingCardProps) {
  if (error) {
    return (
      <View>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!plan) {
    return (
      <Text style={styles.loadingText}>
        Loading feeding plan...
      </Text>
    );
  }

  return (
    <View>
      <Text style={styles.sectionTitle}>
        Daily Feeding 🥣
      </Text>

      <View style={styles.feedingCard}>
        <Text style={styles.feedingDate}>
          {new Date(
            `${plan.dateInfo.date}T00:00:00`
          ).toLocaleDateString('th-TH', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </Text>

        <Text style={styles.feedingSubtitle}>
          Week {plan.dateInfo.weekNo} · {
            plan.dateInfo.dayType === 'WET_DAY'
              ? 'Wet Food Day'
              : 'Dry Food Only'
          }
        </Text>

        {plan.dateInfo.dayType === 'WET_DAY' && (
          <>
            <Text style={styles.feedingHeading}>
              Wet Food Menu (Shared)
            </Text>

            {plan.wetFoods.map((food, index) => (
              <Text key={index} style={styles.feedingText}>
                • {food.food_name}: {food.quantity} {food.unit}
              </Text>
            ))}
          </>
        )}

        <Text style={styles.feedingHeading}>
          Dry Food Targets
        </Text>

        {plan.cats
          .filter(
            (cat, index, array) =>
              array.findIndex(
                (item) => item.cat_id === cat.cat_id
              ) === index
          )
          .map((cat) => {
            const morning = plan.cats.find(
              (item) =>
                item.cat_id === cat.cat_id &&
                item.meal === 'MORNING'
            );

            const evening = plan.cats.find(
              (item) =>
                item.cat_id === cat.cat_id &&
                item.meal === 'EVENING'
            );

            return (
              <View key={cat.cat_id} style={styles.feedingCat}>
                <Text style={styles.feedingCatName}>
                  🐱 {cat.cat_name}
                </Text>

                <Text style={styles.feedingText}>
                  Morning: {morning?.target_quantity ?? '-'} g
                </Text>

                <Text style={styles.feedingText}>
                  Evening: {evening?.target_quantity ?? '-'} g
                </Text>
              </View>
            );
          })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#594438',
    marginHorizontal: 20,
    marginTop: 25,
    marginBottom: 12,
  },
  feedingCard: {
    marginHorizontal: 20,
    padding: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F0E5DD',
  },
  feedingDate: {
    fontSize: 18,
    fontWeight: '800',
    color: '#80513D',
  },
  feedingSubtitle: {
    fontSize: 13,
    color: '#A58B7C',
    marginTop: 5,
    marginBottom: 15,
  },
  feedingHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#594438',
    marginTop: 12,
    marginBottom: 8,
  },
  feedingCat: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0E5DD',
  },
  feedingCatName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#80513D',
    marginBottom: 5,
  },
  feedingText: {
    fontSize: 13,
    color: '#8B7161',
    marginTop: 4,
  },
  loadingText: {
    marginHorizontal: 20,
    color: '#A58B7C',
  },
  errorText: {
    marginHorizontal: 20,
    color: '#C0392B',
  },
});
