/* eslint-disable react-native/no-inline-styles */
import React, { RefObject } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { MONTHS } from '../../constants/dateConstants';
import { SansText } from '../reusable/Text/SansText';
import { DatePickerType, SelectedDateParts } from './DateDropdownModal';

interface Props {
  parts: SelectedDateParts;
  dayRef: RefObject<View>;
  monthRef: RefObject<View>;
  yearRef: RefObject<View>;
  onOpen: (type: DatePickerType) => void;
}

export const DateFieldsRow: React.FC<Props> = ({
  parts,
  dayRef,
  monthRef,
  yearRef,
  onOpen,
}) => {
  const fieldStyle = {
    height: 52,
    borderRadius: 10,
    borderWidth: 1.2,
    borderColor: '#e7c555',
    backgroundColor: '#fdf5da',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingHorizontal: 6,
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 20,
      }}
    >
      <View ref={dayRef} collapsable={false} style={{ width: 78 }}>
        <TouchableOpacity
          onPress={() => onOpen('day')}
          activeOpacity={0.8}
          style={fieldStyle}
        >
          <SansText style={{ fontSize: 15, color: '#222' }}>
            {parts.day || 'DD'}
          </SansText>
        </TouchableOpacity>
      </View>

      <View ref={monthRef} collapsable={false} style={{ flex: 1 }}>
        <TouchableOpacity
          onPress={() => onOpen('month')}
          activeOpacity={0.8}
          style={fieldStyle}
        >
          <SansText style={{ fontSize: 15, color: '#222' }} numberOfLines={1}>
            {parts.month ? MONTHS[parseInt(parts.month, 10) - 1] : 'Month'}
          </SansText>
        </TouchableOpacity>
      </View>

      <View ref={yearRef} collapsable={false} style={{ width: 78 }}>
        <TouchableOpacity
          onPress={() => onOpen('year')}
          activeOpacity={0.8}
          style={fieldStyle}
        >
          <SansText style={{ fontSize: 15, color: '#222' }}>
            {parts.year || 'YYYY'}
          </SansText>
        </TouchableOpacity>
      </View>
    </View>
  );
};