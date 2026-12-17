/* eslint-disable react-hooks/exhaustive-deps */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, useRoute } from '@react-navigation/native';
import { RootState } from '../../../../redux/store';
import { useBookConsultationMutation } from '../../../../redux/features/consultation/consultationApi';
import { useDateSelection } from '../../../../hooks/useDateSelection';
import { useGetAllSlotsByAstrologerIdQuery } from '../../../../redux/features/slot/slotApi';
import { MONTHS, YEARS } from '../../../../constants/dateConstants';
import { Step1ModeSelection } from '../../../../components/RequestConsultationForm/Step1ModeSelection';
import { Step2GuidanceSelection } from '../../../../components/RequestConsultationForm/Step2GuidanceSelection';
import { Step3DetailsAndSlot } from '../../../../components/RequestConsultationForm/Step3DetailsAndSlot';
import AnimatedScreen from '../../../../components/layout/AnimatedScreen';
import QuestionScreen from '../../../../components/RequestConsultationForm/QuestionScreen';
import { DateDropdownModal } from '../../../../components/RequestConsultationForm/DateDropdownModal';
import ScreenWrapper from '../../../../components/layout/ScreenWrapper';

const RequestConsultationForm = () => {
  const route = useRoute<any>();
  const astrologerId = route.params?.id as string;
  const navigation = useNavigation<any>();

  const step = useSelector((state: RootState) => state.userDetailForm.step);
  const savedMode = useSelector(
    (state: RootState) => state.userDetailForm.answers?.mode,
  );
  const savedGuidance = useSelector(
    (state: RootState) => state.userDetailForm.answers?.guidance,
  );
  const savedRequestMessage = useSelector(
    (state: RootState) => state.userDetailForm.answers?.requestMessage,
  );

  const [bookConsultation, { isLoading }] = useBookConsultationMutation();

  const [method, setMethod] = useState<string>(savedMode || '');
  const [requestMessage, setRequestMessage] = useState<string>(
    savedRequestMessage || '',
  );

  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [bookedSlotId, setBookedSlotId] = useState<string | null>(null);

  // Track whether user has pressed "Check Availability" for current date
  const [dateChecked, setDateChecked] = useState(false);

  const {
    selectedDate,
    parts,
    days,
    formattedDate,
    showDatePicker,
    dropdownPos,
    dayRef,
    monthRef,
    yearRef,
    updateDateParts,
    openPicker,
    closePicker,
  } = useDateSelection();

  // Query slots — only fires when method is call AND user explicitly checked
  const {
    data,
    isLoading: isSlotsLoading,
    isFetching: isSlotsFetching,
    refetch: refetchSlots,
  } = useGetAllSlotsByAstrologerIdQuery(
    { id: astrologerId, date: formattedDate },
    {
      skip: method !== 'call' || !dateChecked,
      refetchOnMountOrArgChange: true,
    },
  );

  const slots = data?.data?.slots || [];
  const parentId = data?.data?._id ?? null;

  // Clear selected slot on date change
  useEffect(() => {
    setSelectedSlotId(null);
    setBookedSlotId(null);
  }, [selectedDate]);

  // Reset availability check when date or method changes
  useEffect(() => {
    setDateChecked(false);
    setSelectedSlotId(null);
    setBookedSlotId(null);
  }, [parts.day, parts.month, parts.year, method]);

  // Sync saved mode
  useEffect(() => {
    if (savedMode) setMethod(savedMode);
  }, [savedMode]);

  const clearSlot = useCallback(() => {
    setSelectedSlotId(null);
    setBookedSlotId(null);
  }, []);

  const handleSelectSlot = useCallback(
    (slot: any, parent: string | null) => {
      setSelectedSlotId(slot?._id ?? null);
      setBookedSlotId(parent);
    },
    [],
  );

  const handleCheckAvailability = useCallback(() => {
    setDateChecked(true);
    setSelectedSlotId(null);
    setBookedSlotId(null);
    // Force a fresh fetch (skip will now be false)
    setTimeout(() => {
      refetchSlots();
    }, 0);
  }, [refetchSlots]);

  const handleDateItemPress = useCallback(
    (v: string) => {
      if (showDatePicker === 'day') updateDateParts({ day: v });
      else if (showDatePicker === 'month') updateDateParts({ month: v });
      else if (showDatePicker === 'year') updateDateParts({ year: v });
      closePicker();
    },
    [showDatePicker, updateDateParts, closePicker],
  );

  const isDateItemSelected = useCallback(
    (v: string) => {
      if (showDatePicker === 'day') return parts.day === v;
      if (showDatePicker === 'month') return parts.month === v;
      if (showDatePicker === 'year') return parts.year === v;
      return false;
    },
    [showDatePicker, parts],
  );

  const pickerData = useMemo(() => {
    switch (showDatePicker) {
      case 'day':
        return days.map(d => ({ value: d, label: d }));
      case 'month':
        return MONTHS.map((name, i) => ({ value: String(i + 1), label: name }));
      case 'year':
        return YEARS.map(y => ({ value: y, label: y }));
      default:
        return [];
    }
  }, [showDatePicker, days]);

  const pickerTitle = useMemo(() => {
    if (showDatePicker === 'day') return 'Select Day';
    if (showDatePicker === 'month') return 'Select Month';
    if (showDatePicker === 'year') return 'Select Year';
    return '';
  }, [showDatePicker]);

  const handleFinalSubmit = useCallback(
    async (formData: any) => {
      try {
        const payload: any = {
          astrologer: astrologerId,
          method: formData.mode,
          consultationFor: formData.guidance,
          requestMessage: formData.requestMessage || '',
        };

        if (formData.mode === 'call') {
          if (!selectedSlotId) {
            Alert.alert('Select a slot', 'Please select an available time slot.');
            return;
          }
          if (!bookedSlotId) {
            Alert.alert('Slot unavailable', 'The selected slot is no longer available.');
            return;
          }
          payload.bookedSlotId = selectedSlotId;
          payload.slotId = bookedSlotId;
        }

        const response = await bookConsultation(payload).unwrap();

        navigation.reset({
          index: 1,
          routes: [
            { name: 'AstrologerScreen' },
            { name: 'RequestedFormCompleted' },
          ],
        });
      } catch (error: any) {
        Alert.alert(
          'Error',
          error?.data?.message || 'Something went wrong while booking the consultation.',
        );
      }
    },
    [astrologerId, selectedSlotId, bookedSlotId, bookConsultation, navigation],
  );

  const questions = useMemo(
    () => [
      // STEP 1
      {
        key: 'mode',
        initialValue: savedMode || '',
        text: 'Consult Astrologer',
        description: 'Please select your preferred consultation method.',
        render: ({ value, setValue }: any) => (
          <Step1ModeSelection
            value={value}
            setValue={setValue}
            onMethodChange={setMethod}
            onClearSlot={clearSlot}
          />
        ),
        validate: (value: string) => !!value,
      },

      // STEP 2
      {
        key: 'guidance',
        initialValue: savedGuidance || [],
        text: 'What would you like guidance on?',
        description: 'Select your primary focus areas.',
        render: ({ value, setValue }: any) => (
          <Step2GuidanceSelection value={value} setValue={setValue} />
        ),
        validate: (value: any) =>
          Array.isArray(value) ? value.length > 0 : !!value,
      },

      // STEP 3
      {
        key: 'requestMessage',
        initialValue: savedRequestMessage || '',
        text: 'Tell us more about your consultation',
        description: 'Share the reason or question you would like guidance on.',
        render: ({ value, setValue }: any) => (
          <Step3DetailsAndSlot
            value={value}
            setValue={setValue}
            onRequestMessageChange={setRequestMessage}
            method={method}
            selectedDate={selectedDate}
            parts={parts}
            dayRef={dayRef}
            monthRef={monthRef}
            yearRef={yearRef}
            onOpenPicker={openPicker}
            slots={slots}
            isSlotsLoading={isSlotsLoading}
            isSlotsFetching={isSlotsFetching}
            selectedSlotId={selectedSlotId}
            bookedSlotId={bookedSlotId}
            parentId={parentId}
            onSelectSlot={handleSelectSlot}
            dateChecked={dateChecked}
            onCheckAvailability={handleCheckAvailability}
          />
        ),
        validate: (value: string) => {
          const hasReason = !!value && value.trim().length > 0;
          if (!hasReason) return false;
          if (method === 'call') return !!selectedSlotId;
          return true;
        },
      },
    ],
    [
      savedMode,
      savedGuidance,
      savedRequestMessage,
      method,
      selectedDate,
      parts,
      selectedSlotId,
      bookedSlotId,
      slots,
      parentId,
      isSlotsLoading,
      isSlotsFetching,
      dateChecked,
    ],
  );

  const currentQuestion = questions[step];
  if (!currentQuestion) return null;

  return (
    <AnimatedScreen>
      <ScreenWrapper>
        <QuestionScreen
          key={currentQuestion.key}
          questionKey={currentQuestion.key}
          questionDescription={currentQuestion.description}
          questionText={currentQuestion.text}
          validate={currentQuestion.validate}
          initialValue={currentQuestion.initialValue}
          onFinalSubmit={handleFinalSubmit}
          loading={isLoading}
        >
          {currentQuestion.render}
        </QuestionScreen>

        <DateDropdownModal
          showDatePicker={showDatePicker}
          dropdownPos={dropdownPos}
          title={pickerTitle}
          data={pickerData}
          isSelected={isDateItemSelected}
          onItemPress={handleDateItemPress}
          onClose={closePicker}
        />
      </ScreenWrapper>
    </AnimatedScreen>
  );
};

export default RequestConsultationForm;