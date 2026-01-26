import React from "react";
import { View, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { getCategoryInfo, CategoryType } from "@/types/budget";

interface CategoryIconProps {
  category: CategoryType;
  size?: number;
}

export function CategoryIcon({ category, size = 40 }: CategoryIconProps) {
  const categoryInfo = getCategoryInfo(category);
  const iconSize = size * 0.45;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2.2,
          backgroundColor: categoryInfo.color + "50",
        },
      ]}
    >
      <View
        style={[
          styles.inner,
          {
            width: size * 0.7,
            height: size * 0.7,
            borderRadius: (size * 0.7) / 2,
            backgroundColor: categoryInfo.color + "80",
          },
        ]}
      >
        <Feather
          name={categoryInfo.icon as any}
          size={iconSize}
          color="#FFFFFF"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  inner: {
    alignItems: "center",
    justifyContent: "center",
  },
});
