/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { View } from 'react-native';
import BookIcon from '@/assets/icons/visual/intent/book.svg';
import BriefcaseIcon from '@/assets/icons/visual/intent/briefcase.svg';
import HeartIcon from '@/assets/icons/visual/intent/favourite.svg';
import MarriageIcon from '@/assets/icons/visual/intent/marriage.svg';
import TieIcon from '@/assets/icons/visual/intent/tie.svg';
import WellnessIcon from '@/assets/icons/visual/intent/wellness.svg';
import SelectableOptions from '../reusable/SelectableOptions/SelectableOptions';

const GUIDANCE_OPTIONS = [
  { label: 'Wealth & Finance', value: 'Wealth & Finance', icon: TieIcon },
  { label: 'Education', value: 'Education', icon: BookIcon },
  { label: 'Marriage', value: 'marriage', icon: MarriageIcon },
  { label: 'Health & Wellness', value: 'Health & Wellness', icon: WellnessIcon },
  { label: 'Career Growth', value: 'Career Growth', icon: BriefcaseIcon },
  { label: 'Love & Relationship', value: 'Love & Relationship', icon: HeartIcon },
];

interface Props {
  value: any;
  setValue: (v: any) => void;
}

export const Step2GuidanceSelection: React.FC<Props> = ({ value, setValue }) => (
  <View style={{ marginTop: 24 }}>
    <SelectableOptions
      options={GUIDANCE_OPTIONS}
      value={value}
      onChange={setValue}
    />
  </View>
);