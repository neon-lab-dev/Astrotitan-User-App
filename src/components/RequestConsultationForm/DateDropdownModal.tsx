/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
  Dimensions,
} from 'react-native';
import { DROPDOWN_MAX_HEIGHT, ITEM_HEIGHT } from '../../constants/dateConstants';
import { SatoshiText } from '../reusable/Text/SatoshiText';
import { SansText } from '../reusable/Text/SansText';

export type DatePickerType = 'day' | 'month' | 'year' | null;

export type DropdownPos = {
  top: number;
  left: number;
  width: number;
  height?: number;
} | null;

export type SelectedDateParts = {
  day: string;
  month: string;
  year: string;
};

interface Props {
  showDatePicker: DatePickerType;
  dropdownPos: DropdownPos;
  title: string;
  data: { value: string; label: string }[];
  isSelected: (v: string) => boolean;
  onItemPress: (v: string) => void;
  onClose: () => void;
}

const GAP = 8;
const EDGE_MARGIN = 16;
const HEADER_HEIGHT = 44;

export const DateDropdownModal: React.FC<Props> = ({
  showDatePicker,
  dropdownPos,
  title,
  data,
  isSelected,
  onItemPress,
  onClose,
}) => {
  const screenHeight = Dimensions.get('window').height;
  const screenWidth = Dimensions.get('window').width;

  // ----- Compute placement: below the field, or above if not enough room -----
  let top = 0;
  let maxHeight = DROPDOWN_MAX_HEIGHT;

  if (dropdownPos) {
    // Height available below the tapped field (top of dropdown is field bottom + gap)
    const spaceBelow =
      screenHeight - dropdownPos.top - GAP - EDGE_MARGIN;
    // Height available above the tapped field
    const fieldBottom = dropdownPos.top - GAP; // `top` already includes field height
    const spaceAbove = fieldBottom - EDGE_MARGIN;

    // Estimate needed height from data
    const contentHeight =
      HEADER_HEIGHT + data.length * ITEM_HEIGHT + 8;

    // Prefer opening below; flip above if it doesn't fit and above has more room
    const openAbove =
      contentHeight > spaceBelow && spaceAbove > spaceBelow;

    if (openAbove) {
      maxHeight = Math.min(DROPDOWN_MAX_HEIGHT, spaceAbove);
      // Place bottom of dropdown just above the field
      top = dropdownPos.top - GAP - maxHeight;
      // If we'd go off the top, clamp
      if (top < EDGE_MARGIN) {
        top = EDGE_MARGIN;
      }
    } else {
      maxHeight = Math.min(DROPDOWN_MAX_HEIGHT, spaceBelow);
      top = dropdownPos.top + GAP;
    }
  }

  // ----- Width -----
  let width = 0;
  let left = 0;
  if (dropdownPos) {
    const baseWidth =
      showDatePicker === 'month'
        ? Math.max(dropdownPos.width, 190)
        : Math.max(dropdownPos.width, 120);
    width = baseWidth;
    left = dropdownPos.left;

    // Clamp horizontally so it doesn't overflow right edge
    if (left + width > screenWidth - EDGE_MARGIN) {
      left = Math.max(EDGE_MARGIN, screenWidth - EDGE_MARGIN - width);
    }
  }

  return (
    <Modal
      visible={showDatePicker !== null && dropdownPos !== null}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        {dropdownPos && (
          <View
            style={[
              styles.dropdown,
              {
                position: 'absolute',
                top,
                left,
                width,
                maxHeight,
              },
            ]}
            onStartShouldSetResponder={() => true}
          >
            <View style={styles.dropdownHeader}>
              <SatoshiText
                style={{
                  fontSize: 15,
                  fontFamily: 'Satoshi-Bold',
                  color: '#1a1a2e',
                }}
              >
                {title}
              </SatoshiText>
            </View>

            <FlatList
              data={data}
              keyExtractor={item => item.value}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.dropdownList}
              initialNumToRender={16}
              maxToRenderPerBatch={16}
              windowSize={5}
              removeClippedSubviews={false}
              ItemSeparatorComponent={DropdownSeparator}
              renderItem={({ item }) => {
                const active = isSelected(item.value);
                return (
                  <TouchableOpacity
                    style={[
                      styles.dropdownItem,
                      active && styles.dropdownItemActive,
                    ]}
                    onPress={() => onItemPress(item.value)}
                    activeOpacity={0.6}
                  >
                    <SansText
                      style={[
                        styles.dropdownItemText,
                        active && styles.dropdownItemTextActive,
                      ]}
                      numberOfLines={1}
                    >
                      {item.label}
                    </SansText>
                    {active && (
                      <View style={styles.checkmarkWrap}>
                        <SansText style={styles.checkmark}>✓</SansText>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        )}
      </Pressable>
    </Modal>
  );
};

const DropdownSeparator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  backdrop: { flex: 1 },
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
      android: { elevation: 12 },
    }),
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F1ECE0',
  },
  dropdownList: { paddingVertical: 4 },
  dropdownItem: {
    height: ITEM_HEIGHT,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownItemActive: { backgroundColor: '#FBF4DC' },
  dropdownItemText: {
    fontSize: 15,
    color: '#1a1a2e',
    fontFamily: 'Satoshi-Medium',
    flex: 1,
  },
  dropdownItemTextActive: {
    color: '#A8861B',
    fontFamily: 'Satoshi-Bold',
  },
  checkmarkWrap: { width: 20, alignItems: 'flex-end' },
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