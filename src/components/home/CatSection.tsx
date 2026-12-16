
import { StyleSheet, Text, View } from 'react-native';

import CatCard from '@/components/cats/CatCard';

type Cat = {
  id: string;
  name: string;
  care_type: 'RENAL' | 'NORMAL';
};

type CatSectionProps = {
  cats: Cat[];
};

export default function CatSection({ cats }: CatSectionProps) {
  const renalCats = cats.filter(
    (cat) => cat.care_type === 'RENAL'
  );

  const normalCats = cats.filter(
    (cat) => cat.care_type === 'NORMAL'
  );

  return (
    <View>
      <Text style={styles.sectionTitle}>
        สมาชิกในบ้าน
      </Text>

      <Text style={styles.groupTitle}>
        กลุ่มดูแลพิเศษ
      </Text>

      {renalCats.map((cat) => (
        <CatCard
          key={cat.id}
          name={cat.name}
          isRenal
        />
      ))}

      <Text style={styles.groupTitle}>
        สมาชิกอีก 5 ตัว
      </Text>

      <View style={styles.catGrid}>
        {normalCats.map((cat) => (
          <View key={cat.id} style={styles.gridItem}>
            <CatCard name={cat.name} />
          </View>
        ))}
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
  groupTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8B7161',
    marginHorizontal: 20,
    marginBottom: 10,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
  },
  gridItem: {
    width: '50%',
  },
});
