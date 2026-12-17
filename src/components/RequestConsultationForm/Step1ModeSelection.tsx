/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { View } from 'react-native';
import CallIcon from '@/assets/icons/visual/call.svg';
import ChatIcon from '@/assets/icons/actions/bubble-chat.svg';
import SelectableOptions from '../reusable/SelectableOptions/SelectableOptions';

const MODE_OPTIONS = [
  { label: 'Schedule a Call', value: 'call', icon: CallIcon },
  { label: 'Schedule a Chat', value: 'chat', icon: ChatIcon },
];

interface Props {
  value: string;
  setValue: (v: string) => void;
  onMethodChange: (m: string) => void;
  onClearSlot: () => void;
}

export const Step1ModeSelection: React.FC<Props> = ({
  value,
  setValue,
  onMethodChange,
  onClearSlot,
}) => (
  <View style={{ marginTop: 24 }}>
    <SelectableOptions
      options={MODE_OPTIONS}
      value={value}
      onChange={(newValue: string) => {
        onMethodChange(newValue);
        setValue(newValue);
        if (newValue !== 'call') onClearSlot();
      }}
    />
  </View>
);