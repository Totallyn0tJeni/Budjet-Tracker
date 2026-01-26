import React from "react";
import { View, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { getCategoryInfo, CategoryType } from "@/types/budget";
import { BorderRadius } from "@/constants/theme";

interface CategoryIconProps {
  category: CategoryType;
  size?: number;
}

export function CategoryIcon({ category, size = 40 }: CategoryIconProps) {
  const categoryInfo = getCategoryInfo(category);
  const iconSize = size * 0.5;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2.5,
          backgroundColor: categoryInfo.color + "40",
        },
      ]}
    >
      <Feather
        name={categoryInfo.icon as any}
        size={iconSize}
        color={categoryInfo.color}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
});
