import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import HorizontalDotIcon from '../../assets/icons/HorizontalDotsIcon.png';
const mockPrograms = [
  { id: 1, title: 'Guru Sandesha', date: '6th Jan , 6:00 Am' },
  { id: 2, title: 'Bhajan', date: '27th Jan , 7:00 Am' },
  { id: 3, title: 'Special Pooja', date: '5th Feb , 5:30 Am' },
  { id: 4, title: 'Spiritual Talk', date: '10th Feb , 6:30 Pm' },
];

const ROW_HEIGHT = 34;
const HEADER_HEIGHT = 34;
const COLLAPSED_HEIGHT = HEADER_HEIGHT + ROW_HEIGHT * 2; // ≈ 102

const UpcomingProgramsSection = () => {
  const [programs, setPrograms] = useState([]);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    setPrograms(mockPrograms);
  }, []);

  const displayedPrograms = showAll ? programs : programs.slice(0, 2);

  return (
    <View style={[styles.wrapper, !showAll && { height: COLLAPSED_HEIGHT }]}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Upcoming Program</Text>
        <TouchableOpacity
          onPress={() => setShowAll(!showAll)}
          style={styles.viewAllBtn}
          activeOpacity={0.7}
        >
          <Image
            source={HorizontalDotIcon}
            style={styles.threeDotsIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

      {/* LIST */}
      <FlatList
        data={displayedPrograms}
        keyExtractor={item => item.id.toString()}
        scrollEnabled={false}
        renderItem={({ item, index }) => (
          <View
            style={[
              styles.row,
              index !== displayedPrograms.length - 1 && styles.rowBorder,
            ]}
          >
            <Text style={styles.programTitle}>{item.title}</Text>
            <Text style={styles.programDate}>{item.date}</Text>
          </View>
        )}
      />
    </View>
  );
};

export default UpcomingProgramsSection;

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'stretch',

    marginHorizontal: 12, // same as other sections
    backgroundColor: colors.background,
    borderRadius: 16,
    borderWidth: 0.2,
    borderColor: '#D6C096',
    elevation: 4,
    overflow: 'hidden',
  },

  headerRow: {
    height: 34,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: '#FFC107',
  },

  headerTitle: {
    fontSize: 14,
    color: '#000',
    fontFamily: fonts.semiBold,
  },

  viewAllText: {
    color: '#CC7604',
    fontSize: 8,
    fontFamily: fonts.medium,
  },
  threeDotsIcon: {
    width: 32,
    height: 10,
  },

  row: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    backgroundColor: '#fff',
  },

  rowBorder: {
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5C28A',
  },

  programTitle: {
    fontSize: 14,
    color: '#000',
    fontFamily: fonts.semiBold,
  },

  programDate: {
    fontSize: 13,
    color: '#000',
    fontFamily: fonts.medium,
  },
});
