/* eslint-disable react-native/no-inline-styles */
import StarIcon from '@/assets/icons/visual/star.svg';
import ChatIcon from '@/assets/icons/actions/bubble-chat.svg';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import AnimatedScreen from '../../../../layout/AnimatedScreen';
import { SatoshiText } from '../../../../reusable/Text/SatoshiText';
import { SansText } from '../../../../reusable/Text/SansText';
import { useNavigation } from '@react-navigation/native';
import { useGetMeQuery, useLazyGetMeQuery } from '../../../../../redux/features/auth/authApi';
import { useState } from 'react';
import PremiumRequiredModal from '../../../../AstrologersPage/PremiumRequiredModal/PremiumRequiredModal';

export const AstrologerCard = ({ item }: any) => {
  const navigation = useNavigation<any>();
  const [showPremiumModal, setShowPremiumModal] = useState<boolean>(false);
  const { data: myProfile } = useGetMeQuery({});

    const [getMe] = useLazyGetMeQuery({});

  const handleConsultPress = async() => {
     const meRes = await getMe({}).unwrap();
          const finalUser = meRes.data;
    const isPremium = finalUser?.profile?.isPremiumUser;
    if (!isPremium) {
      setShowPremiumModal(true);
    } else {
      navigation.navigate('RequestConsultationForm', { id: item?._id });
    }
  };

  return (
    <AnimatedScreen>
      <View style={styles.card}>
        {/* Top Section: Tappable Profile Info */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.cardTop}
          onPress={() =>
            navigation.navigate('AstrologerDetailsScreen', { id: item._id })
          }
        >
          <Image
            source={
              item?.profilePicture
                ? { uri: item?.profilePicture }
                : require('@/assets/images/user-profile-placeholder.png')
            }
            style={styles.avatar}
          />

          <View style={styles.infoContainer}>
            <View>
              <SatoshiText style={styles.name} numberOfLines={1}>
                {item?.displayName}
              </SatoshiText>

              <SansText style={styles.sub} numberOfLines={1}>
                {item?.areaOfPractice?.length
                  ? item?.areaOfPractice.slice(0, 2).join(' • ')
                  : 'General Astrology'}
              </SansText>
            </View>

            <SansText
              style={styles.desc}
              numberOfLines={3}
              ellipsizeMode="tail"
            >
              {item?.bio || 'No description available'}
            </SansText>
          </View>
        </TouchableOpacity>

        {/* Bottom Footer: Rating on Left, Custom Consult Button on Right */}
        <View style={styles.cardFooter}>
          <View style={styles.ratingRow}>
            <StarIcon height={15} width={15} />
            <SatoshiText style={styles.rating}>
              {item?.rating ?? '0.0'}
            </SatoshiText>
            <SansText style={styles.reviews}>
              ({item?.reviews?.length || 0})
            </SansText>
          </View>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={handleConsultPress}
            style={styles.consultButton}
          >
            <ChatIcon height={14} width={14} />
            <SatoshiText style={styles.consultButtonText}>
              Consult now
            </SatoshiText>
          </TouchableOpacity>
        </View>

        <PremiumRequiredModal
          visible={showPremiumModal}
          onClose={() => setShowPremiumModal(false)}
          onNavigateToSubscription={() => {
            setShowPremiumModal(false);
            navigation.navigate('SubscriptionScreen');
          }}
        />
      </View>
    </AnimatedScreen>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FBF7EB',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D4AF37',
  },

  cardTop: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },

  avatar: {
    width: 84,
    height: 84,
    borderRadius: 12,
    backgroundColor: '#F0E8CD',
  },

  infoContainer: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 4,
  },

  name: {
    fontSize: 16,
    lineHeight: 20,
    fontFamily: 'Satoshi-Bold',
    color: '#0D0D0D',
  },

  sub: {
    fontSize: 12,
    color: '#6E5A1E',
    fontWeight: '500',
    lineHeight: 16,
    marginTop: 2,
  },

  desc: {
    fontSize: 12,
    color: '#4A4A4A',
    lineHeight: 16,
    marginTop: 2,
  },

  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(212, 175, 55, 0.25)',
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  rating: {
    fontSize: 13,
    color: '#0D0D0D',
    fontFamily: 'Satoshi-Bold',
  },

  reviews: {
    fontSize: 12,
    color: '#757575',
  },

  consultButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#D4AF37',
  },

  consultButtonText: {
    fontSize: 12,
    fontFamily: 'Satoshi-Bold',
    color: '#0D0D0D',
  },
});