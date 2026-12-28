/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, ScrollView, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import AppHeader from '../reusable/AppHeader/AppHeader';
import ReusableButton from '../reusable/ReusableButton/ReusableButton';
import { RootState, store } from '../../redux/store';
import {
  nextStep,
  prevStep,
  setAnswer,
} from '../../redux/features/RequestConsultationForm/RequestConsultationFormSlice';

interface Props {
  questionKey: string;
  questionText: string;
  questionDescription: string;
  validate?: (value: any) => boolean;
  initialValue?: any;
  onFinalSubmit?: (data: any) => void;
  children: (props: {
    value: any;
    setValue: (val: any) => void;
  }) => React.ReactNode;
  loading: boolean;
}

const QuestionScreen: React.FC<Props> = ({
  questionKey,
  questionText,
  questionDescription,
  children,
  validate,
  initialValue,
  onFinalSubmit,
  loading = false,
}) => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();

  const savedValue = useSelector(
    (state: RootState) => state.userDetailForm.answers[questionKey],
  );

  const step = useSelector((state: RootState) => state.userDetailForm.step);

  const totalSteps = 3;

  // Initial value computed ONCE per mount (per questionKey).
  // We intentionally do NOT re-sync on every prop change — that was the loop.
  const initialRef = useRef<any>(
    savedValue !== undefined ? savedValue : initialValue,
  );

  const [value, setValue] = useState<any>(initialRef.current);

  // Reset state ONLY when the question itself changes (i.e. step changes).
  // Depend on `questionKey` (primitive string) — never on initialValue/savedValue,
  // which can be new object/array references on every parent render.
  useEffect(() => {
    const next =
      savedValue !== undefined
        ? savedValue
        : Array.isArray(initialValue)
        ? []
        : initialValue ?? '';

    setValue(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionKey]);

  // Keep a ref to the latest value for event handlers / focus effects
  // so we don't need `value` in their dependency arrays.
  const valueRef = useRef(value);
  valueRef.current = value;

  // ==================================================
  // VALIDATION
  // ==================================================

  const isValid = validate ? validate(value) : true;

  const handleNext = () => {
    dispatch(setAnswer({ key: questionKey, value: valueRef.current }));

    if (step === totalSteps - 1) {
      const currentAnswers = store.getState().userDetailForm.answers;
      const finalData = {
        ...currentAnswers,
        [questionKey]: valueRef.current,
      };
      console.log('FINAL FORM DATA:', finalData);
      onFinalSubmit?.(finalData);
      return;
    }
    dispatch(nextStep());
  };

  // ==================================================
  // HARDWARE BACK (no `value` dep — uses ref)
  // ==================================================

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (step > 0) {
          dispatch(setAnswer({ key: questionKey, value: valueRef.current }));
          dispatch(prevStep());
          return true;
        }
        return false;
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );

      return () => subscription.remove();
    }, [step, dispatch, questionKey]),
  );

  // ==================================================
  // HEADER BACK
  // ==================================================

  const handleBack = () => {
    dispatch(setAnswer({ key: questionKey, value: valueRef.current }));

    if (step === 0) {
      navigation.goBack();
      return;
    }
    dispatch(prevStep());
  };

  // ==================================================
  // UI
  // ==================================================

  return (
    <View style={{ flex: 1 }}>
      <AppHeader
        onPressBack={handleBack}
        step={step}
        totalSteps={totalSteps}
        title={questionText}
        description={questionDescription}
      />

      <View style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: 30,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children({
            value,
            setValue,
          })}
        </ScrollView>
      </View>

      
        <View
          style={{
            padding: 16,
            backgroundColor: '#FBF7EB',
            borderTopRightRadius: 12,
            borderTopLeftRadius: 12,
          }}
        >
          <ReusableButton
            title={step === totalSteps - 1 ? 'Book Appointment' : 'Continue'}
            variant="solid"
            onPress={handleNext}
            loading={loading}
            disabled={!isValid}
          />
        </View>
      
    </View>
  );
};

export default QuestionScreen;