import { useCallback, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import {
  CURRENT_YEAR,
  MAX_YEAR,
  getDaysInMonth,
  isValidDate,
} from '../constants/dateConstants';
import { DatePickerType, DropdownPos, SelectedDateParts } from '../components/RequestConsultationForm/DateDropdownModal';

export const useDateSelection = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });

  const [parts, setParts] = useState<SelectedDateParts>(() => {
    const now = new Date();
    return {
      day: String(now.getDate()).padStart(2, '0'),
      month: String(now.getMonth() + 1),
      year: String(now.getFullYear()),
    };
  });

  const [showDatePicker, setShowDatePicker] = useState<DatePickerType>(null);
  const [dropdownPos, setDropdownPos] = useState<DropdownPos>(null);

  const dayRef = useRef<View>(null);
  const monthRef = useRef<View>(null);
  const yearRef = useRef<View>(null);

  const formattedDate = useMemo(() => {
    const d = isValidDate(selectedDate) ? selectedDate : new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      '0',
    )}-${String(d.getDate()).padStart(2, '0')}`;
  }, [selectedDate]);

  const days = useMemo(() => {
    const month = parseInt(parts.month, 10) || 1;
    const year = parseInt(parts.year, 10) || CURRENT_YEAR;
    const total = getDaysInMonth(month, year);
    return Array.from({ length: total }, (_, i) =>
      String(i + 1).padStart(2, '0'),
    );
  }, [parts.month, parts.year]);

  const updateDateParts = useCallback(
    (incoming: Partial<SelectedDateParts>) => {
      setParts(prev => {
        const nextDay = incoming.day ?? prev.day;
        const nextMonth = incoming.month ?? prev.month;
        const nextYear = incoming.year ?? prev.year;

        const month = parseInt(nextMonth, 10);
        const year = parseInt(nextYear, 10);

        if (!Number.isFinite(month) || month < 1 || month > 12) return prev;
        if (!Number.isFinite(year) || year < CURRENT_YEAR || year > MAX_YEAR) {
          return prev;
        }

        const maxDay = getDaysInMonth(month, year);
        let day = parseInt(nextDay, 10);
        if (!Number.isFinite(day) || day < 1) day = 1;
        if (day > maxDay) day = maxDay;

        // Clamp any past date back to today
        const today = new Date();
        if (
          year === today.getFullYear() &&
          (month < today.getMonth() + 1 ||
            (month === today.getMonth() + 1 && day < today.getDate()))
        ) {
          const t = {
            day: String(today.getDate()).padStart(2, '0'),
            month: String(today.getMonth() + 1),
            year: String(today.getFullYear()),
          };
          setSelectedDate(
            new Date(today.getFullYear(), today.getMonth(), today.getDate()),
          );
          return t;
        }

        setSelectedDate(new Date(year, month - 1, day));
        return {
          day: String(day).padStart(2, '0'),
          month: String(month),
          year: String(year),
        };
      });
    },
    [],
  );

  const openPicker = useCallback((type: DatePickerType) => {
    const ref = type === 'day' ? dayRef : type === 'month' ? monthRef : yearRef;
    ref.current?.measureInWindow((x, y, width, height) => {
      setDropdownPos({ top: y + height + 8, left: x, width });
      setShowDatePicker(type);
    });
  }, []);

  const closePicker = useCallback(() => {
    setShowDatePicker(null);
    setDropdownPos(null);
  }, []);

  return {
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
  };
};