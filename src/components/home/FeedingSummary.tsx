
import { StyleSheet, Text, View } from 'react-native';

type FeedingSummaryProps = {
  morningCompleted: number;
  eveningCompleted: number;
};

export default function FeedingSummary({
  morningCompleted,
  eveningCompleted,
}: FeedingSummaryProps) {
  return (
    <View>
      <Text style={styles.sectionTitle}>
        สรุปอาหารวันนี้
      </Text>

      <View style={styles.summaryCard}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>
            {morningCompleted}/5
          </Text>
          <Text style={styles.summaryLabel}>
            กินอาหารเช้าแล้ว
          </Text>
        </View>

        <View style={styles.summaryDivider} />

        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>
            {eveningCompleted}/5
          </Text>
          <Text style={styles.summaryLabel}>
            กินอาหารเย็นแล้ว
          </Text>
        </View>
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
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginHorizontal: 20,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F0E5DD',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 25,
    fontWeight: '800',
    color: '#B87556',
  },
  summaryLabel: {
    fontSize: 11,
    color: '#A58B7C',
    marginTop: 5,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#F0E5DD',
  },
});
