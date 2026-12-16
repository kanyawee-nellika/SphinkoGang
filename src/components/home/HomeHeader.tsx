
import { StyleSheet, Text, View } from 'react-native';

export default function HomeHeader() {
  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.logo}>SphinkoGang 🐾</Text>
        <Text style={styles.subtitle}>
          CAT CARE DASHBOARD
        </Text>
      </View>

      <Text style={styles.headerEmoji}>🏠</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontSize: 25,
    fontWeight: '800',
    color: '#B87556',
  },
  subtitle: {
    fontSize: 10,
    letterSpacing: 2,
    color: '#A58B7C',
    marginTop: 4,
  },
  headerEmoji: {
    fontSize: 30,
  },
});
