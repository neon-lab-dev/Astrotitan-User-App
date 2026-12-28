/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { ActivityIndicator, TouchableOpacity, View } from 'react-native';
import { SansText } from '../reusable/Text/SansText';

interface Props {
  slots: any[];
  isLoading: boolean;
  isFetching: boolean;
  selectedSlotId: string | null;
  onSelect: (slot: any, parentId: string | null) => void;
  parentId: string | null;
}

export const SlotList: React.FC<Props> = ({
  slots,
  isLoading,
  isFetching,
  selectedSlotId,
  onSelect,
  parentId,
}) => {
  if (isLoading || isFetching) {
    return (
      <View
        style={{
          paddingVertical: 28,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="small" color="#D4AF37" />
        <SansText
          style={{
            fontSize: 14,
            color: '#777',
            marginTop: 10,
          }}
        >
          Loading available slots...
        </SansText>
      </View>
    );
  }

  const available = slots?.filter(s => !s.isBooked) ?? [];

  if (available.length === 0) {
    return (
      <View style={{ paddingVertical: 20 }}>
        <SansText style={{ fontSize: 14, color: '#ff0101', textAlign: 'center' }}>
          No slots are available for this date.
        </SansText>
      </View>
    );
  }

  return (
    <>
      {available.map(slot => {
        const isSelected = selectedSlotId === slot?._id;
        return (
          <TouchableOpacity
            key={slot?._id}
            onPress={() => onSelect(slot, parentId)}
            style={{
              borderWidth: 1,
              borderColor: isSelected ? '#e7c555' : '#E5E5E5',
              backgroundColor: isSelected ? '#fdf5da' : '#FFF',
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 15,
              marginBottom: 10,
            }}
          >
            <SansText
              style={{ fontSize: 14, fontFamily:"Sans-Medium", color: '#222' }}
            >
              {slot?.startTime || slot?.start || slot?.from} -{' '}
              {slot?.endTime || slot?.end || slot?.to}
            </SansText>
          </TouchableOpacity>
        );
      })}
    </>
  );
};