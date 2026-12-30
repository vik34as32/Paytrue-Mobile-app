import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { LoginTab } from '@/types/auth';

interface LoginTabsProps {
  activeTab: LoginTab;
  onChange: (tab: LoginTab) => void;
}

const TABS = [
  { id: 'mobile' as const, label: 'Mobile', icon: 'phone-portrait-outline' },
  { id: 'email' as const, label: 'Email', icon: 'mail-outline' },
];

const LoginTabsComponent = ({ activeTab, onChange }: LoginTabsProps) => (
  <View style={styles.wrap} accessibilityRole="tablist">
    {TABS.map(tab => {
      const active = activeTab === tab.id;
      return (
        <Pressable
          key={tab.id}
          onPress={() => onChange(tab.id)}
          accessibilityRole="tab"
          accessibilityState={{ selected: active }}
          accessibilityLabel={`${tab.label} login`}
          style={styles.tabPressable}>
          {active ? (
            <LinearGradient
              colors={[Colors.authBlue, Colors.authBlueMid]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.tabActive}>
              <Icon name={tab.icon} size={16} color={Colors.white} />
              <Text style={styles.labelActive}>{tab.label}</Text>
            </LinearGradient>
          ) : (
            <View style={styles.tabInactive}>
              <Icon name={tab.icon} size={16} color={Colors.authMuted} />
              <Text style={styles.labelInactive}>{tab.label}</Text>
            </View>
          )}
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
    backgroundColor: '#F8FAFC',
    borderRadius: Radius.pill,
    padding: 4,
  },
  tabPressable: {
    flex: 1,
  },
  tabActive: {
    height: 44,
    borderRadius: Radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: Colors.authBlue,
    shadowOpacity: 0.28,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  tabInactive: {
    height: 44,
    borderRadius: Radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'transparent',
  },
  labelActive: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.white,
  },
  labelInactive: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.body,
  },
});

export const LoginTabs = memo(LoginTabsComponent);
