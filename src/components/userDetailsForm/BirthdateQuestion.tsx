/* eslint-disable react-native/no-inline-styles */
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  Pressable,
  Dimensions,
  Platform,
} from 'react-native';
import { SansText } from '../reusable/Text/SansText';

/* ================= DATE CONSTANTS ================= */

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const CURRENT_YEAR = new Date().getFullYear();
const MIN_YEAR = CURRENT_YEAR - 100;

const YEARS = Array.from(
  { length: CURRENT_YEAR - MIN_YEAR + 1 },
  (_, i) => String(CURRENT_YEAR - i),
);

const getDaysInMonth = (month: number, year: number) =>
  new Date(year, month, 0).getDate();

/* ================= VALIDATION / PARSE ================= */

const isValidDate = (date: string) => {
  if (!date) return false;
  const regex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/(19|20)\d{2}$/;
  if (!regex.test(date)) return false;
  const [day, month, year] = date.split('/').map(Number);
  const d = new Date(year, month - 1, day);
  return (
    d.getFullYear() === year &&
    d.getMonth() === month - 1 &&
    d.getDate() === day
  );
};

const formatDateToString = (date: Date) => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

/* ================= TYPES ================= */

type DatePickerType = 'day' | 'month' | 'year' | null;
type DropdownPos = { top: number; left: number; width: number } | null;

const ITEM_HEIGHT = 46;
const DROPDOWN_MAX_HEIGHT = 296;

/* ================= COMPONENT ================= */

const BirthdateQuestion = ({ value, setValue, error }: any) => {
  const [showDatePicker, setShowDatePicker] = useState<DatePickerType>(null);
  const [dropdownPos, setDropdownPos] = useState<DropdownPos>(null);

  const dayRef = useRef<View>(null);
  const monthRef = useRef<View>(null);
  const yearRef = useRef<View>(null);

  /* ---------- LOCAL STATE ---------- */
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState('');

  /* ---------- DAYS LIST ---------- */
  const days = useMemo(() => {
    const month = parseInt(selectedMonth) || 1;
    const year = parseInt(selectedYear) || CURRENT_YEAR;
    const total = getDaysInMonth(month, year);
    return Array.from({ length: total }, (_, i) =>
      String(i + 1).padStart(2, '0'),
    );
  }, [selectedMonth, selectedYear]);

  /* ---------- SYNC incoming value -> local ---------- */
  useEffect(() => {
    if (!value) {
      setSelectedDay('');
      setSelectedMonth('');
      setSelectedYear('');
      return;
    }
    if (!isValidDate(value)) return;
    const [dd, mm, yyyy] = value.split('/');
    setSelectedDay(dd);
    setSelectedMonth(String(parseInt(mm)));
    setSelectedYear(yyyy);
  }, [value]);

  /* ---------- SYNC local -> outgoing ---------- */
  useEffect(() => {
    if (!selectedDay || !selectedMonth || !selectedYear) return;

    const day = parseInt(selectedDay);
    const month = parseInt(selectedMonth);
    const year = parseInt(selectedYear);
    const maxDay = getDaysInMonth(month, year);

    if (day > maxDay) {
      setSelectedDay(String(maxDay).padStart(2, '0'));
      return;
    }

    const date = new Date(year, month - 1, day);
    const formatted = formatDateToString(date);

    if (formatted !== value) {
      setValue(formatted);
    }
  }, [selectedDay, selectedMonth, selectedYear, setValue, value]);

  /* ---------- OPEN DROPDOWN (measure field position) ---------- */
  const openPicker = useCallback((type: DatePickerType) => {
    const ref =
      type === 'day' ? dayRef : type === 'month' ? monthRef : yearRef;

    ref.current?.measureInWindow((x, y, width, height) => {
      setDropdownPos({
        top: y + height + 8,
        left: x,
        width,
      });
      setShowDatePicker(type);
    });
  }, []);

  const closePicker = useCallback(() => {
    setShowDatePicker(null);
    // keep dropdownPos so the closing fade animation has a target,
    // then clear on next tick to avoid "jump to 0,0" flash.
    requestAnimationFrame(() => setDropdownPos(null));
  }, []);

  /* ---------- HANDLERS ---------- */
  const handleDaySelect = useCallback((day: string) => {
    setSelectedDay(day);
    setShowDatePicker(null);
  }, []);

  const handleMonthSelect = useCallback((month1Based: string) => {
    setSelectedMonth(month1Based);
    setShowDatePicker(null);
  }, []);

  const handleYearSelect = useCallback((year: string) => {
    setSelectedYear(year);
    setShowDatePicker(null);
  }, []);

  /* ---------- DATA (memoized) ---------- */
  const pickerData = useMemo(() => {
    switch (showDatePicker) {
      case 'day':
        return days.map(d => ({ value: d, label: d }));
      case 'month':
        return MONTHS.map((name, i) => ({
          value: String(i + 1),
          label: name,
        }));
      case 'year':
        return YEARS.map(y => ({ value: y, label: y }));
      default:
        return [];
    }
  }, [showDatePicker, days]);

  const isDateItemSelected = useCallback(
    (v: string) => {
      if (showDatePicker === 'day') return selectedDay === v;
      if (showDatePicker === 'month') return selectedMonth === v;
      if (showDatePicker === 'year') return selectedYear === v;
      return false;
    },
    [showDatePicker, selectedDay, selectedMonth, selectedYear],
  );

  const handleDateItemPress = useCallback(
    (v: string) => {
      if (showDatePicker === 'day') handleDaySelect(v);
      else if (showDatePicker === 'month') handleMonthSelect(v);
      else if (showDatePicker === 'year') handleYearSelect(v);
    },
    [showDatePicker, handleDaySelect, handleMonthSelect, handleYearSelect],
  );

  const monthLabel = selectedMonth
    ? MONTHS[parseInt(selectedMonth) - 1]
    : '';

  const screenHeight = Dimensions.get('window').height;
  const dropdownMaxHeight = dropdownPos
    ? Math.min(DROPDOWN_MAX_HEIGHT, screenHeight - dropdownPos.top - 40)
    : DROPDOWN_MAX_HEIGHT;

  const dropdownWidth = dropdownPos
    ? showDatePicker === 'month'
      ? Math.max(dropdownPos.width, 180)
      : Math.max(dropdownPos.width, 96)
    : 0;

  /* ---------- RENDER ITEM (stable) ---------- */
  const renderItem = useCallback(
    ({ item }: { item: { value: string; label: string } }) => {
      const isSelected = isDateItemSelected(item.value);
      return (
        <TouchableOpacity
          style={[
            styles.dropdownItem,
            isSelected && styles.dropdownItemActive,
          ]}
          onPress={() => handleDateItemPress(item.value)}
          activeOpacity={0.6}
          accessibilityRole="button"
          accessibilityState={{ selected: isSelected }}
          accessibilityLabel={item.label}
        >
          <SansText
            style={[
              styles.dropdownItemText,
              isSelected && styles.dropdownItemTextActive,
            ]}
            numberOfLines={1}
          >
            {item.label}
          </SansText>
          {isSelected && (
            <View style={styles.checkmarkWrap}>
              <SansText style={styles.checkmark}>✓</SansText>
            </View>
          )}
        </TouchableOpacity>
      );
    },
    [isDateItemSelected, handleDateItemPress],
  );

  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    [],
  );

  return (
    <View style={{ marginTop: 24 }}>
      <SansText style={styles.label}>Date of Birth</SansText>

      {/* DD / Month / YYYY */}
      <View style={styles.dateRow}>
        <View ref={dayRef} collapsable={false} style={styles.dayFieldWrap}>
          <TouchableOpacity
            style={[styles.dateField, error && styles.datePickerError]}
            onPress={() => openPicker('day')}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Select day"
          >
            <SansText
              style={[
                styles.dateFieldText,
                !selectedDay && styles.datePickerPlaceholder,
              ]}
            >
              {selectedDay || 'DD'}
            </SansText>
          </TouchableOpacity>
        </View>

        <View
          ref={monthRef}
          collapsable={false}
          style={styles.monthFieldWrap}
        >
          <TouchableOpacity
            style={[
              styles.dateField,
              styles.dateFieldWide,
              error && styles.datePickerError,
            ]}
            onPress={() => openPicker('month')}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Select month"
          >
            <SansText
              style={[
                styles.dateFieldText,
                !selectedMonth && styles.datePickerPlaceholder,
              ]}
              numberOfLines={1}
            >
              {monthLabel || 'Month'}
            </SansText>
          </TouchableOpacity>
        </View>

        <View ref={yearRef} collapsable={false} style={styles.yearFieldWrap}>
          <TouchableOpacity
            style={[styles.dateField, error && styles.datePickerError]}
            onPress={() => openPicker('year')}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Select year"
          >
            <SansText
              style={[
                styles.dateFieldText,
                !selectedYear && styles.datePickerPlaceholder,
              ]}
            >
              {selectedYear || 'YYYY'}
            </SansText>
          </TouchableOpacity>
        </View>
      </View>

      {error && <SansText style={styles.errorText}>{error}</SansText>}

      {/* ---------- ANCHORED DROPDOWN MODAL ---------- */}
      <Modal
        visible={showDatePicker !== null && dropdownPos !== null}
        transparent
        animationType="fade"
        onRequestClose={closePicker}
      >
        <Pressable style={styles.backdrop} onPress={closePicker}>
          {dropdownPos && (
            <View
              style={[
                styles.dropdown,
                {
                  position: 'absolute',
                  top: dropdownPos.top,
                  left: dropdownPos.left,
                  width: dropdownWidth,
                  maxHeight: dropdownMaxHeight,
                },
              ]}
              onStartShouldSetResponder={() => true}
            >
              <FlatList
                data={pickerData}
                keyExtractor={item => item.value}
                numColumns={1}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.dropdownList}
                initialNumToRender={16}
                maxToRenderPerBatch={16}
                windowSize={5}
                removeClippedSubviews={false}
                getItemLayout={getItemLayout}
                ItemSeparatorComponent={DropdownSeparator}
                renderItem={renderItem}
              />
            </View>
          )}
        </Pressable>
      </Modal>
    </View>
  );
};

const DropdownSeparator = () => <View style={styles.separator} />;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    color: '#0D0D0D',
    lineHeight: 26,
    marginBottom: 6,
    letterSpacing: 0.1,
  },

  /* ---------- DATE ROW ---------- */
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dayFieldWrap: {
    flex: 1,
    minWidth: 78,
  },
  monthFieldWrap: {
    flex: 1.45,
  },
  yearFieldWrap: {
    flex: 1.1,
    minWidth: 84,
  },
  dateField: {
    height: 54,
    borderWidth: 1,
    borderColor: '#E8D48A',
    backgroundColor: '#FCF6E1',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#C7A534',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 2,
      },
      android: {
        elevation: 0,
      },
    }),
  },
  dateFieldWide: {
    width: '100%',
  },
  dateFieldText: {
    fontSize: 15,
    color: '#1a1a2e',
    letterSpacing: 0.2,
  },
  datePickerPlaceholder: {
    color: '#A39A78',
  },
  datePickerError: {
    borderColor: '#FF3B30',
    backgroundColor: '#FFF5F5',
  },
  errorText: {
    fontSize: 12,
    color: '#FF3B30',
    marginTop: 6,
    letterSpacing: 0.1,
  },

  /* ---------- DROPDOWN ---------- */
  backdrop: {
    flex: 1,
  },
  dropdown: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E6E1D2',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  dropdownList: {
    paddingVertical: 4,
  },
  dropdownItem: {
    height: ITEM_HEIGHT,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownItemActive: {
    backgroundColor: '#FBF4DC',
  },
  dropdownItemText: {
    fontSize: 15,
    color: '#1a1a2e',
    fontFamily: 'Satoshi-Medium',
    flex: 1,
    letterSpacing: 0.1,
  },
  dropdownItemTextActive: {
    color: '#A8861B',
    fontFamily: 'Satoshi-Bold',
  },
  checkmarkWrap: {
    width: 20,
    alignItems: 'flex-end',
  },
  checkmark: {
    fontSize: 15,
    color: '#A8861B',
    fontFamily: 'Satoshi-Bold',
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#F1ECE0',
    marginHorizontal: 12,
  },
});

export default BirthdateQuestion;