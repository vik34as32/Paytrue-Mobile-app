import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface PasswordStrengthProps {
  password: string;
  showChecklist?: boolean;
}

const RULES = [
  {
    id: 'length',
    label: 'At least 8 characters',
    test: (v: string) => v.length >= 8,
  },
  {
    id: 'upper',
    label: 'One uppercase letter (A-Z)',
    test: (v: string) => /[A-Z]/.test(v),
  },
  {
    id: 'lower',
    label: 'One lowercase letter (a-z)',
    test: (v: string) => /[a-z]/.test(v),
  },
  {
    id: 'number',
    label: 'One number (0-9)',
    test: (v: string) => /[0-9]/.test(v),
  },
  {
    id: 'special',
    label: 'One special character (!@#$%^&*)',
    test: (v: string) => /[^A-Za-z0-9]/.test(v),
  },
];

const PasswordStrengthComponent = ({
  password,
  showChecklist = true,
}: PasswordStrengthProps) => {
  const results = useMemo(
    () => RULES.map(rule => ({ ...rule, passed: rule.test(password) })),
    [password],
  );
  const score = results.filter(item => item.passed).length;
  const strengthLabel =
    score <= 1 ? 'Weak' : score <= 2 ? 'Fair' : score <= 4 ? 'Strong' : 'Strong';
  const barColor =
    score <= 1 ? Colors.danger : score <= 2 ? Colors.warning : Colors.success;
  const segments = 4;
  const filled = Math.min(segments, Math.ceil((score / RULES.length) * segments));

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>Password Strength</Text>
        <Text style={[styles.score, { color: barColor }]}>
          {password ? strengthLabel : '—'}
        </Text>
      </View>

      <View style={styles.segments}>
        {Array.from({ length: segments }).map((_, index) => (
          <View
            key={`seg-${index}`}
            style={[
              styles.segment,
              {
                backgroundColor:
                  index < filled ? barColor : Colors.border,
              },
            ]}
          />
        ))}
      </View>

      {showChecklist ? (
        <View style={styles.checklist}>
          <View style={styles.checklistHeader}>
            <Icon name="shield-checkmark" size={16} color={Colors.authBlue} />
            <Text style={styles.checklistTitle}>Password must contain:</Text>
          </View>
          {results.map(rule => (
            <View key={rule.id} style={styles.ruleRow}>
              <Icon
                name={rule.passed ? 'checkmark-circle' : 'ellipse-outline'}
                size={16}
                color={rule.passed ? Colors.success : Colors.authMuted}
              />
              <Text
                style={[styles.ruleText, rule.passed && styles.ruleTextPassed]}>
                {rule.label}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginBottom: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  title: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  score: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
  },
  segments: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: Spacing.md,
  },
  segment: {
    flex: 1,
    height: 6,
    borderRadius: 999,
  },
  checklist: {
    backgroundColor: '#EAF2FF',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#D7E4F7',
  },
  checklistHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.sm,
  },
  checklistTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  ruleText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  ruleTextPassed: {
    color: Colors.successDark,
    fontFamily: FontFamily.medium,
  },
});

export const PasswordStrength = memo(PasswordStrengthComponent);
