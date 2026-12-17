/* eslint-disable react-native/no-inline-styles */
import React, { RefObject, useEffect } from 'react';
import { TouchableOpacity, View } from 'react-native';
import AppInput from '../reusable/InputField/AppInput';
import { SansText } from '../reusable/Text/SansText';
import { DateFieldsRow } from './DateFieldsRow';
import { isValidDate } from '../../constants/dateConstants';
import { SlotList } from './SlotList';
import { DatePickerType, SelectedDateParts } from './DateDropdownModal';

interface Props {
  value: string;
  setValue: (v: string) => void;
  onRequestMessageChange: (v: string) => void;
  method: string;

  // date
  selectedDate: Date;
  parts: SelectedDateParts;
  dayRef: RefObject<View>;
  monthRef: RefObject<View>;
  yearRef: RefObject<View>;
  onOpenPicker: (type: DatePickerType) => void;

  // slots
  slots: any[];
  isSlotsLoading: boolean;
  isSlotsFetching: boolean;
  selectedSlotId: string | null;
  bookedSlotId: string | null;
  parentId: string | null;
  onSelectSlot: (slot: any, parentId: string | null) => void;

  // availability check
  dateChecked: boolean;
  onCheckAvailability: () => void;
}

export const Step3DetailsAndSlot: React.FC<Props> = ({
  value,
  setValue,
  onRequestMessageChange,
  method,
  selectedDate,
  parts,
  dayRef,
  monthRef,
  yearRef,
  onOpenPicker,
  slots,
  isSlotsLoading,
  isSlotsFetching,
  selectedSlotId,
  parentId,
  onSelectSlot,
  dateChecked,
  onCheckAvailability,
} : any) => {
  // Reset local view if the selected date parts change
  useEffect(() => {
    // Parent resets dateChecked; this ensures no stale UI.
  }, [parts.day, parts.month, parts.year]);

  const isLoading = isSlotsLoading || isSlotsFetching;

  return (
    <View style={{ marginTop: 24 }}>
      <AppInput
        label="Share your concern"
        value={typeof value === 'string' ? value : ''}
        onChangeText={(text: string) => {
          setValue(text);
          onRequestMessageChange(text);
        }}
        placeholder="Tell the astrologer about your concern."
        placeholderTextColor="#999"
        multiline
        numberOfLines={4}
        style={{ height: 100, textAlignVertical: 'top' }}
      />

      {method === 'call' && (
        <>
          <SansText
            style={{
              marginBottom: 10,
              marginTop: 10,
              fontSize: 14,
              color: '#0D0D0D',
              lineHeight: 26,
            }}
          >
            Select Date
          </SansText>

          <DateFieldsRow
            parts={parts}
            dayRef={dayRef}
            monthRef={monthRef}
            yearRef={yearRef}
            onOpen={onOpenPicker}
          />

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 12,
            }}
          >
            <SansText style={{ fontSize: 15, color: '#222' }}>
              Available Slots
            </SansText>

            {/* Right side: Check Availability button OR selected date */}
            {!dateChecked ? (
              <TouchableOpacity
                onPress={onCheckAvailability}
                disabled={isLoading}
                activeOpacity={0.7}
              >
                <SansText
                  style={{
                    fontSize: 13,
                    color: '#ad8a16',
                    fontFamily: 'Satoshi-Bold',
                    textDecorationLine: 'underline',
                  }}
                >
                  {isLoading ? 'Checking...' : 'Check Availability'}
                </SansText>
              </TouchableOpacity>
            ) : (
              <SansText style={{ fontSize: 13, color: '#777' }}>
                {isValidDate(selectedDate)
                  ? selectedDate.toLocaleDateString('en-IN', {
                      weekday: 'short',
                      day: '2-digit',
                      month: 'short',
                    })
                  : ''}
              </SansText>
            )}
          </View>

          {/* Only show spinner/list after user has checked availability */}
          {dateChecked && (
            <SlotList
              slots={slots}
              isLoading={isSlotsLoading}
              isFetching={isSlotsFetching}
              selectedSlotId={selectedSlotId}
              onSelect={onSelectSlot}
              parentId={parentId}
            />
          )}
        </>
      )}
    </View>
  );
};