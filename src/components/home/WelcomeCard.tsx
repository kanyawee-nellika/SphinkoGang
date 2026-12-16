
import { StyleSheet, Text, View } from 'react-native';

export default function WelcomeCard() {
  return (
    <View style={styles.welcomeCard}>
      <Text style={styles.welcomeTitle}>
        วันนี้ดูแลแก๊งเหมียวกัน!
      </Text>

      <Text style={styles.welcomeNumber}>
        6 Cats
      </Text>

      <Text style={styles.welcomeDescription}>
        ทุกเรื่องของเจ้านายทั้ง 6 ตัว
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  welcomeCard: {
    marginHorizontal: 20,
    padding: 20,
    backgroundColor: '#F3DFD1',
    borderRadius: 20,
  },
  welcomeTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#80513D',
  },
  welcomeNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: '#80513D',
    marginTop: 8,
  },
  welcomeDescription: {
    fontSize: 12,
    color: '#80513D',
    marginTop: 4,
  },
});
