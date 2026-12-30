import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '@/components/common/AppToast';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { pickPaymentScreenshot } from '@/modules/fundRequest/utils/imagePicker';
import {
  PROFILE_ISSUE_TYPES,
  PROFILE_PRIORITIES,
  type SupportTicket,
} from '@/modules/profile/types';
import { ticketService } from '@/modules/profile/services/ticket.service';
import type { ProfileStackParamList } from '@/modules/profile/navigation/types';

type Props = NativeStackScreenProps<ProfileStackParamList, 'RaiseTicket'>;

const schema = z.object({
  issueType: z.string().min(1, 'Select issue type'),
  title: z.string().min(4, 'Enter a short title'),
  description: z.string().min(10, 'Describe the issue'),
  priority: z.string().min(1, 'Select priority'),
});

type FormValues = z.infer<typeof schema>;

const RaiseTicketScreenComponent = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const [submitting, setSubmitting] = useState(false);
  const [attachment, setAttachment] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      issueType: PROFILE_ISSUE_TYPES[0],
      title: '',
      description: '',
      priority: 'MEDIUM',
    },
    mode: 'onChange',
  });

  const issueType = watch('issueType');
  const priority = watch('priority');

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const list = await ticketService.list();
      setTickets(list);
    } catch (error) {
      setHistoryError(
        error instanceof Error ? error.message : 'Unable to load tickets',
      );
      setTickets([]);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const grouped = useMemo(() => {
    const open = tickets.filter(t => t.status === 'OPEN');
    const pending = tickets.filter(t => t.status === 'PENDING');
    const resolved = tickets.filter(
      t => t.status === 'RESOLVED' || t.status === 'CLOSED',
    );
    return { open, pending, resolved };
  }, [tickets]);

  const onAttach = useCallback(async () => {
    try {
      const image = await pickPaymentScreenshot();
      if (image) {
        setAttachment({
          uri: image.uri,
          name: image.name,
          type: image.type,
        });
      }
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Unable to attach file',
        'error',
      );
    }
  }, []);

  const onSubmit = handleSubmit(async values => {
    setSubmitting(true);
    try {
      await ticketService.create({
        ...values,
        attachmentUri: attachment?.uri,
        attachmentName: attachment?.name,
        attachmentType: attachment?.type,
      });
      showToast('Ticket submitted', 'success');
      reset({
        issueType: PROFILE_ISSUE_TYPES[0],
        title: '',
        description: '',
        priority: 'MEDIUM',
      });
      setAttachment(null);
      loadHistory();
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Unable to submit ticket',
        'error',
      );
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={Colors.heading}
          />
        </Pressable>
        <Text style={styles.title}>Raise Ticket</Text>
        <View style={styles.spacer} />
      </View>

      <KeyboardAwareScrollView
        contentContainerStyle={{
          padding: Spacing.lg,
          paddingBottom: insets.bottom + Spacing['5xl'],
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Text style={styles.label}>Issue Type</Text>
        <View style={styles.chipRow}>
          {PROFILE_ISSUE_TYPES.map(type => (
            <Pressable
              key={type}
              onPress={() => setValue('issueType', type, { shouldValidate: true })}
              style={[
                styles.chip,
                issueType === type && styles.chipActive,
              ]}>
              <Text
                style={[
                  styles.chipText,
                  issueType === type && styles.chipTextActive,
                ]}>
                {type}
              </Text>
            </Pressable>
          ))}
        </View>
        {errors.issueType ? (
          <Text style={styles.error}>{errors.issueType.message}</Text>
        ) : null}

        <Controller
          control={control}
          name="title"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Title"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.title?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Description"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              multiline
              numberOfLines={4}
              error={errors.description?.message}
            />
          )}
        />

        <Text style={styles.label}>Priority</Text>
        <View style={styles.chipRow}>
          {PROFILE_PRIORITIES.map(item => (
            <Pressable
              key={item}
              onPress={() => setValue('priority', item, { shouldValidate: true })}
              style={[styles.chip, priority === item && styles.chipActive]}>
              <Text
                style={[
                  styles.chipText,
                  priority === item && styles.chipTextActive,
                ]}>
                {item}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable onPress={onAttach} style={[styles.attach, Shadow.soft]}>
          <MaterialCommunityIcons
            name="paperclip"
            size={20}
            color={Colors.primary}
          />
          <Text style={styles.attachText}>
            {attachment ? attachment.name : 'Attachment Upload'}
          </Text>
        </Pressable>

        <Button
          title="Submit Ticket"
          onPress={onSubmit}
          loading={submitting}
          showArrow={false}
          style={styles.submit}
        />

        <Text style={styles.historyTitle}>Ticket History</Text>
        {historyLoading ? (
          <ActivityIndicator color={Colors.primary} />
        ) : historyError ? (
          <View style={styles.historyError}>
            <Text style={styles.error}>{historyError}</Text>
            <Pressable onPress={loadHistory}>
              <Text style={styles.retry}>Retry</Text>
            </Pressable>
          </View>
        ) : tickets.length === 0 ? (
          <Text style={styles.empty}>No tickets yet</Text>
        ) : (
          <>
            <HistoryGroup title="Open" items={grouped.open} tone="#2563EB" />
            <HistoryGroup
              title="Pending"
              items={grouped.pending}
              tone="#D97706"
            />
            <HistoryGroup
              title="Resolved"
              items={grouped.resolved}
              tone="#059669"
            />
          </>
        )}
      </KeyboardAwareScrollView>
    </View>
  );
};

const HistoryGroup = ({
  title,
  items,
  tone,
}: {
  title: string;
  items: SupportTicket[];
  tone: string;
}) => {
  if (!items.length) {
    return null;
  }
  return (
    <View style={styles.group}>
      <Text style={[styles.groupTitle, { color: tone }]}>{title}</Text>
      {items.map(item => (
        <View key={item.id} style={[styles.ticket, Shadow.soft]}>
          <View style={styles.ticketTop}>
            <Text style={styles.ticketTitle}>{item.title}</Text>
            <Text style={[styles.ticketStatus, { color: tone }]}>
              {item.status}
            </Text>
          </View>
          <Text style={styles.ticketMeta}>
            {item.issueType} · {item.priority}
          </Text>
          {item.description ? (
            <Text style={styles.ticketDesc} numberOfLines={2}>
              {item.description}
            </Text>
          ) : null}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.homeBackground },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
  },
  spacer: { width: 24 },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
    marginBottom: Spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  chip: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.softBlue,
    borderColor: Colors.primary,
  },
  chipText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  chipTextActive: { color: Colors.primary },
  attach: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  attachText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.heading,
    flex: 1,
  },
  submit: { marginBottom: Spacing.xl },
  historyTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    marginBottom: Spacing.md,
  },
  empty: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  historyError: { alignItems: 'flex-start', gap: Spacing.xs },
  error: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.danger,
    marginBottom: Spacing.sm,
  },
  retry: {
    fontFamily: FontFamily.semiBold,
    color: Colors.primary,
  },
  group: { marginBottom: Spacing.lg },
  groupTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
  },
  ticket: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  ticketTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  ticketTitle: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  ticketStatus: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
  },
  ticketMeta: {
    marginTop: 4,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
  ticketDesc: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
});

export const RaiseTicketScreen = memo(RaiseTicketScreenComponent);
