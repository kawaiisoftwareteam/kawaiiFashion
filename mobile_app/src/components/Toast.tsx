import { Ionicons } from "@expo/vector-icons";
import { Platform, StyleSheet, Text, View } from "react-native";
import { FullWindowOverlay } from "react-native-screens";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCart } from "../context/CartContext";
import { colors, fonts, radius, shadows } from "../theme";

export function Toast() {
  const { toast } = useCart();
  const insets = useSafeAreaInsets();
  if (!toast) return null;

  const card = (
    <View
      pointerEvents="none"
      style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) + 86 }]}
    >
      <View style={styles.card}>
        <View style={styles.icon}>
          <Ionicons name="checkmark" size={16} color={colors.white} />
        </View>
        <Text style={styles.text} numberOfLines={2}>
          {toast}
        </Text>
      </View>
    </View>
  );

  if (Platform.OS === "ios") {
    return <FullWindowOverlay>{card}</FullWindowOverlay>;
  }

  return (
    <View pointerEvents="none" style={styles.host}>
      {card}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    elevation: 24,
  },
  wrap: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 0,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.ink,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radius.md,
    ...shadows.lifted,
  },
  icon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.crimson,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    flex: 1,
    color: colors.white,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
  },
});
