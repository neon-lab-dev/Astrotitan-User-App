
import { useEffect } from "react";
import { Image, StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { SatoshiText } from "../../components/reusable/Text/SatoshiText";
import { SansText } from "../../components/reusable/Text/SansText";
import ReusableButton from "../../components/reusable/ReusableButton/ReusableButton";
import { useNavigation } from "@react-navigation/native";
import { Storage } from "../../services/storage/storage";
import ScreenWrapper from "../../components/layout/ScreenWrapper";

export default function OnboardingScreen() {
  const navigation = useNavigation<any>();
  const rotation = useSharedValue(0);
  const { width, height } = useWindowDimensions();

  const imageSize = Math.min(width * 0.85, height * 0.38);

  const finish = async () => {
    await Storage.setOnboardingDone();
    navigation.replace("RegisterWithEmail");
  };

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, {
        duration: 12000,
        easing: Easing.linear,
      }),
      -1,
      false
    );

    return () => {
      rotation.value = 0;
    };
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        {/* Image stays in the top area */}
        <View style={styles.topSection}>
          <Animated.View style={animatedStyle}>
            <Image
              source={require("../../assets/images/planets.webp")}
              style={{
                width: imageSize,
                height: imageSize,
              }}
              resizeMode="contain"
            />
          </Animated.View>
        </View>

        {/* Text and button stay at the bottom */}
        <View style={styles.bottomSection}>
          <View style={styles.textSection}>
            <SatoshiText style={styles.title}>
              Astrology, Made Clear
            </SatoshiText>

            <SansText style={styles.subtitle}>
              Personalized insights designed for real-life decisions.
            </SansText>
          </View>

          <ReusableButton
            onPress={finish}
            title="Get Started"
            variant="solid"
            width={300}
            paddingHorizontal={22}
          />
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },

  topSection: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
  },

  bottomSection: {
    alignItems: "center",
    gap: 24,
    paddingBottom: 8,
  },

  textSection: {
    width: "100%",
    alignItems: "center",
    gap: 12,
  },

  title: {
    fontSize: 21,
    fontFamily: "Satoshi-Bold",
    color: "#0D0D0D",
    lineHeight: 32,
    letterSpacing: -0.07,
    textAlign: "center",
  },

  subtitle: {
    fontSize: 14,
    color: "#0D0D0D",
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 20,
  },
});
