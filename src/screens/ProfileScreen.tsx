import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Switch,
  Platform,
  Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useColors, spacing, radius, shadows, HEADER_TOP, createTypography } from '../theme';
import { globalStyles } from '../theme/globalStyles';
import * as api from '../services/api';
import { FadeInView, SkeletonCard, SkeletonParagraph, PickerModal, Card, Button, Avatar, EmptyState, ErrorState } from '../components';
import { Icon } from '../utils/icons';

const MBTI_TYPES = [
  'INTJ', 'INTP', 'ENTJ', 'ENTP',
  'INFJ', 'INFP', 'ENFJ', 'ENFP',
  'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
  'ISTP', 'ISFP', 'ESTP', 'ESFP',
];

const ZODIAC_SIGNS = [
  '白羊座', '金牛座', '双子座', '巨蟹座',
  '狮子座', '处女座', '天秤座', '天蝎座',
  '射手座', '摩羯座', '水瓶座', '双鱼座',
];

interface ProfileData {
  id: number;
  nickname: string;
  email: string;
  mbti: string | null;
  zodiac: string | null;
  gender: string | null;
  partner_id: number | null;
}

interface PartnerInfo {
  id: number;
  nickname: string;
  mbti: string | null;
  zodiac: string | null;
  gender: string | null;
}

export default function ProfileScreen() {
  const colors = useColors();
  const typo = createTypography(colors);
  const navigation = useNavigation<any>();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [partner, setPartner] = useState<PartnerInfo | null>(null);
  const [anniversaries, setAnniversaries] = useState<any[]>([]);
  const [showAnniModal, setShowAnniModal] = useState(false);
  const [anniName, setAnniName] = useState('');
  const [anniDate, setAnniDate] = useState('');
  const [anniSaving, setAnniSaving] = useState(false);

  const [editMBTI, setEditMBTI] = useState('');
  const [editZodiac, setEditZodiac] = useState('');
  const [editGender, setEditGender] = useState('');
  const [editPartnerMBTI, setEditPartnerMBTI] = useState('');
  const [editPartnerZodiac, setEditPartnerZodiac] = useState('');
  const [editPartnerGender, setEditPartnerGender] = useState('');

  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [generatingCode, setGeneratingCode] = useState(false);
  const [inputCode, setInputCode] = useState('');
  const [bindingCode, setBindingCode] = useState(false);

  const [notificationsOn, setNotificationsOn] = useState(true);

  const hasToken = api.getToken() !== null;

  const loadData = useCallback(async () => {
    if (!hasToken) { setLoading(false); return; }
    try {
      setLoading(true);
      const [profileData, partnerData] = await Promise.all([
        api.auth.getProfile(),
        api.partner.status(),
      ]);
      setProfile(profileData);
      setEditMBTI(profileData.mbti || '');
      setEditZodiac(profileData.zodiac || '');
      setEditGender(profileData.gender || '');
      setEditPartnerMBTI((profileData as any).partner_mbti || '');
      setEditPartnerZodiac((profileData as any).partner_zodiac || '');
      setEditPartnerGender((profileData as any).partner_gender || '');
      setPartner(partnerData);
      api.anniversaries.list().then(setAnniversaries).catch(() => {});
    } catch (e: any) {
      console.log('加载资料失败:', e.message);
    } finally {
      setLoading(false);
    }
  }, [hasToken]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleSaveProfile = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      await api.auth.updateProfile({
        mbti: editMBTI || undefined,
        zodiac: editZodiac || undefined,
        gender: editGender || undefined,
        partner_mbti: editPartnerMBTI || undefined,
        partner_zodiac: editPartnerZodiac || undefined,
        partner_gender: editPartnerGender || undefined,
      });
      setProfile({ ...profile, mbti: editMBTI || null, zodiac: editZodiac || null, gender: editGender || null });
      Alert.alert('保存成功', '个人信息已更新');
    } catch (e: any) {
      Alert.alert('保存失败', e.message || '请稍后重试');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateInvite = async () => {
    setGeneratingCode(true);
    try {
      const res = await api.partner.invite();
      setInviteCode(res.invite_code);
    } catch (e: any) {
      Alert.alert('生成失败', e.message || '请稍后重试');
    } finally {
      setGeneratingCode(false);
    }
  };

  const handleCopyCode = () => {
    if (!inviteCode) return;
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(inviteCode).then(() => Alert.alert('已复制', '邀请码已复制到剪贴板'));
    } else {
      Alert.alert('邀请码', inviteCode);
    }
  };

  const handleBindCode = async () => {
    if (!inputCode.trim()) return;
    setBindingCode(true);
    try {
      const res = await api.partner.bind(inputCode.trim());
      Alert.alert('绑定成功', res.message || '已与伴侣绑定');
      setInputCode('');
      const partnerData = await api.partner.status();
      setPartner(partnerData);
      if (profile) { setProfile({ ...profile, partner_id: partnerData?.id || null }); }
    } catch (e: any) {
      Alert.alert('绑定失败', e.message || '邀请码无效');
    } finally {
      setBindingCode(false);
    }
  };

  const handleLogout = async () => {
    api.setToken(null);
    await AsyncStorage.removeItem('auth_token');
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.location.reload();
    } else {
      (navigation as any).reset?.({ index: 0, routes: [{ name: 'Root' }] });
    }
  };

  if (!hasToken) {
    return (
      <View style={[globalStyles.fill, globalStyles.center, { backgroundColor: colors.bg }]}>
        <EmptyState title="请先登录" description="登录后查看和管理个人中心" icon="lock-closed-outline" />
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.bg }]}>
        <SkeletonCard height={100} style={{ width: 100, borderRadius: 50, marginBottom: spacing.lg }} />
        <SkeletonParagraph lines={2} lineHeight={14} gap={8} style={{ width: '60%', alignSelf: 'center' }} />
        <View style={{ height: spacing.xl }} />
        <SkeletonCard height={200} style={{ marginBottom: spacing.lg }} />
        <SkeletonCard height={180} />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={[globalStyles.fill, globalStyles.center, { backgroundColor: colors.bg }]}>
        <ErrorState message="加载失败" onRetry={loadData} />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bgSecondary }]} contentContainerStyle={styles.content}>
      {/* Header — Avatar prominence */}
      <View style={styles.header}>
        <Avatar name={profile.nickname} size={80} />
        <Text style={[typo.heroTitle, { marginTop: spacing.md, marginBottom: spacing.xs, textAlign: 'center' }]}>{profile.nickname}</Text>
        <Text style={typo.bodySecondary}>{profile.email}</Text>
      </View>

      {/* Personal Info Card */}
      <FadeInView delay={100}>
        <Card variant="elevated" style={styles.cardGap}>
          <Text style={[typo.cardTitle, { marginBottom: spacing.xl }]}>个人信息</Text>
          <View style={styles.fieldRow}>
            <Text style={typo.label}>MBTI 类型</Text>
            <PickerModal value={editMBTI} onChange={setEditMBTI} options={MBTI_TYPES} placeholder="选择 MBTI" variant="bg" showArrow minWidth={100} />
          </View>
          <View style={styles.fieldRow}>
            <Text style={typo.label}>星座</Text>
            <PickerModal value={editZodiac} onChange={setEditZodiac} options={ZODIAC_SIGNS} placeholder="选择星座" variant="bg" showArrow minWidth={100} />
          </View>
          <View style={styles.fieldRow}>
            <Text style={typo.label}>性别</Text>
            <GenderToggle value={editGender} onChange={setEditGender} colors={colors} />
          </View>
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          {partner ? (
            <View>
              <Text style={[typo.label, { fontWeight: '600', marginBottom: spacing.md }]}>对方的信息</Text>
              <Text style={[typo.caption, { marginBottom: spacing.xl, lineHeight: 20 }]}>
                已绑定伴侣 {partner.nickname}，对方的信息会自动从其资料同步
              </Text>
              <View style={styles.fieldRow}>
                <Text style={typo.label}>对方 MBTI</Text>
                <Text style={typo.body}>{partner.mbti || '未设置'}</Text>
              </View>
              <View style={styles.fieldRow}>
                <Text style={typo.label}>对方星座</Text>
                <Text style={typo.body}>{partner.zodiac || '未设置'}</Text>
              </View>
              <View style={styles.fieldRow}>
                <Text style={typo.label}>对方性别</Text>
                <Text style={typo.body}>{partner.gender || '未设置'}</Text>
              </View>
            </View>
          ) : (
            <View>
              <Text style={[typo.label, { fontWeight: '600', marginBottom: spacing.md }]}>对方的信息（自动填充分析表单）</Text>
              <Text style={[typo.caption, { marginBottom: spacing.xl, lineHeight: 20 }]}>
                填写伴侣的信息后，分析表单会自动填充
              </Text>
              <View style={styles.fieldRow}>
                <Text style={typo.label}>对方 MBTI</Text>
                <PickerModal value={editPartnerMBTI} onChange={setEditPartnerMBTI} options={MBTI_TYPES} placeholder="选择 MBTI" variant="bg" showArrow minWidth={100} />
              </View>
              <View style={styles.fieldRow}>
                <Text style={typo.label}>对方星座</Text>
                <PickerModal value={editPartnerZodiac} onChange={setEditPartnerZodiac} options={ZODIAC_SIGNS} placeholder="选择星座" variant="bg" showArrow minWidth={100} />
              </View>
              <View style={styles.fieldRow}>
                <Text style={typo.label}>对方性别</Text>
                <GenderToggle value={editPartnerGender} onChange={setEditPartnerGender} colors={colors} />
              </View>
            </View>
          )}
          <Button variant="primary" title="保存修改" onPress={handleSaveProfile} loading={saving} disabled={saving} style={{ alignSelf: 'stretch', marginTop: spacing.md }} />
        </Card>
      </FadeInView>

      {/* Partner Binding Card */}
      <FadeInView delay={200}>
        <Card variant="elevated" style={styles.cardGap}>
          <Text style={[typo.cardTitle, { marginBottom: spacing.xl }]}>伴侣绑定</Text>
        {partner ? (
          <View>
            <View style={styles.partnerRow}>
              <Avatar name={partner.nickname} size={52} />
              <View style={styles.partnerInfo}>
                <View style={styles.partnerNameRow}>
                  <Text style={typo.body}>{partner.nickname}</Text>
                  <View style={[styles.boundBadge, { backgroundColor: colors.success + '20', borderColor: colors.success + '40' }]}>
                    <Text style={[styles.boundBadgeText, { color: colors.success }]}>已绑定</Text>
                  </View>
                </View>
                <Text style={[typo.caption, { color: colors.textLight }]}>
                  {[partner.mbti, partner.zodiac, partner.gender].filter(Boolean).join(' · ') || '暂未填写详细信息'}
                </Text>
              </View>
            </View>
          </View>
        ) : (
          <View>
            <Text style={[typo.bodySecondary, { marginBottom: spacing.xl }]}>与伴侣绑定后，可以生成专属的关系分析和建议</Text>
            <View style={styles.inviteSection}>
              {inviteCode ? (
                <View style={[styles.codeDisplay, { backgroundColor: colors.primaryLight }]}>
                  <Text style={typo.caption}>你的邀请码</Text>
                  <TouchableOpacity onPress={handleCopyCode}>
                    <Text style={[styles.codeValue, { color: colors.primary }]}>{inviteCode}</Text>
                  </TouchableOpacity>
                  <Text style={typo.caption}>点击复制邀请码，分享给伴侣</Text>
                </View>
              ) : (
                <Button variant="ghost" title="生成邀请码" onPress={handleGenerateInvite} loading={generatingCode} disabled={generatingCode} />
              )}
            </View>
            <View style={styles.dividerRow}>
              <View style={[styles.dividerLine, { backgroundColor: colors.divider }]} />
              <Text style={typo.caption}>或</Text>
              <View style={[styles.dividerLine, { backgroundColor: colors.divider }]} />
            </View>
            <View style={styles.bindSection}>
              <Text style={[typo.label, { marginBottom: spacing.sm }]}>输入伴侣的邀请码</Text>
              <View style={styles.bindInputRow}>
                <TextInput style={[styles.bindTextInput, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg }]} placeholder="邀请码" placeholderTextColor={colors.textLight} value={inputCode} onChangeText={setInputCode} autoCapitalize="characters" />
                <Button variant="primary" title="绑定" onPress={handleBindCode} disabled={!inputCode.trim() || bindingCode} loading={bindingCode} style={{ borderRadius: 12 }} />
              </View>
            </View>
          </View>
        )}
      </Card>
    </FadeInView>

      {/* Anniversaries */}
      <FadeInView delay={300}>
        <Card variant="elevated" style={styles.cardGap}>
          <View style={styles.cardHeader}>
            <Text style={typo.cardTitle}>💕 纪念日</Text>
            <TouchableOpacity onPress={() => setShowAnniModal(true)}>
              <Text style={[styles.addLink, { color: colors.primary }]}>+ 添加</Text>
            </TouchableOpacity>
          </View>
          {anniversaries.length === 0 ? (
            <Text style={[styles.hintText, { color: colors.textSecondary }]}>还没有纪念日</Text>
          ) : (
            anniversaries.map(a => (
              <Card key={a.id} variant="outlined" noPadding style={{ padding: spacing.md, marginBottom: spacing.sm, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={typo.body}>{a.name}</Text>
                  <Text style={typo.caption}>距今 {a.days_since} 天 · 下一个在 {a.days_until} 天后</Text>
                </View>
                <Button variant="ghost" title="删除" size="sm" onPress={() => { api.anniversaries.delete(a.id).then(() => setAnniversaries(prev => prev.filter(x => x.id !== a.id))); }} style={{ marginLeft: spacing.sm }} />
              </Card>
            ))
          )}
        </Card>
      </FadeInView>

      {/* Settings Card */}
      <FadeInView delay={400}>
        <Card variant="elevated" style={styles.cardGap}>
          <Text style={[typo.cardTitle, { marginBottom: spacing.xl }]}>设置</Text>
          <View style={styles.settingRow}>
            <Text style={typo.body}>通知设置</Text>
            <Switch value={notificationsOn} onValueChange={setNotificationsOn} trackColor={{ false: colors.border, true: colors.primaryLight }} thumbColor={notificationsOn ? colors.primary : '#f4f3f4'} />
          </View>
          <View style={[styles.settingDivider, { backgroundColor: colors.divider }]} />
          <View style={styles.settingRow}>
            <Text style={typo.body}>版本信息</Text>
            <Text style={typo.caption}>v1.0.0</Text>
          </View>
        </Card>
      </FadeInView>

      {/* My Posts shortcut */}
      <FadeInView delay={450}>
        <Card variant="ghost" style={styles.cardGap}>
          <TouchableOpacity
            style={styles.myPostsRow}
            onPress={() => navigation.navigate('MyPosts')}
            activeOpacity={0.7}
          >
            <View style={[styles.myPostsIcon, { backgroundColor: colors.primaryLight }]}>
              <Icon name="file-tray-full-outline" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={typo.body}>我的动态</Text>
              <Text style={typo.bodySecondary}>查看和管理你发布的内容</Text>
            </View>
            <Icon name="chevron-forward-outline" size={20} color={colors.textLight} />
          </TouchableOpacity>
        </Card>
      </FadeInView>

      <FadeInView delay={500}>
        <View style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
          <Button variant="danger" title="退出登录" onPress={handleLogout} />
        </View>
      </FadeInView>

      <View style={{ height: 60 }} />

      {/* Add Anniversary Modal */}
      <Modal visible={showAnniModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[typo.sectionTitle, { textAlign: 'center', marginBottom: spacing.xl }]}>添加纪念日</Text>
            <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bgSecondary }]} placeholder="名称（如：在一起）" placeholderTextColor={colors.textLight} value={anniName} onChangeText={setAnniName} />
            <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bgSecondary }]} placeholder="日期（YYYY-MM-DD）" placeholderTextColor={colors.textLight} value={anniDate} onChangeText={setAnniDate} />
            <Button variant="primary" title="保存" onPress={async () => {
              if (!anniName.trim() || !anniDate.trim()) return;
              setAnniSaving(true);
              try {
                await api.anniversaries.create({ name: anniName.trim(), date: anniDate });
                const list = await api.anniversaries.list();
                setAnniversaries(list);
                setShowAnniModal(false);
                setAnniName(''); setAnniDate('');
              } catch (e: any) { /* error */ }
              finally { setAnniSaving(false); }
            }} loading={anniSaving} disabled={anniSaving} style={{ alignSelf: 'stretch' }} />
            <TouchableOpacity onPress={() => setShowAnniModal(false)} style={{ marginTop: spacing.lg }}>
              <Text style={[typo.bodySecondary, { textAlign: 'center' }]}>取消</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

// ===== Sub-components =====

function GenderToggle({ value, onChange, colors }: { value: string; onChange: (v: string) => void; colors: any }) {
  return (
    <View style={genderStyles.row}>
      {['男', '女'].map((g) => (
        <TouchableOpacity key={g}
          style={[genderStyles.option, { borderColor: colors.border, backgroundColor: colors.bg }, value === g && { backgroundColor: colors.primaryLight, borderColor: colors.primary }]}
          onPress={() => onChange(g)}>
          <Text style={[genderStyles.text, { color: colors.textSecondary }, value === g && { color: colors.primary, fontWeight: '600' }]}>{g}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.xl, paddingTop: HEADER_TOP },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { alignItems: 'center', paddingVertical: spacing.xl, marginBottom: spacing.lg },
  cardGap: { marginBottom: spacing.lg },
  fieldRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg, zIndex: 10 },
  divider: { height: 1, marginVertical: spacing.lg },
  inviteSection: { alignItems: 'center', marginBottom: spacing.xl },
  codeDisplay: { alignItems: 'center', borderRadius: 12, padding: spacing.lg, width: '100%' },
  codeValue: { fontSize: 28, fontWeight: '700', letterSpacing: 4, marginBottom: spacing.sm, marginTop: spacing.sm },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xl },
  dividerLine: { flex: 1, height: 1 },
  bindSection: {},
  bindInputRow: { flexDirection: 'row', gap: spacing.sm },
  bindTextInput: { flex: 1, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, fontSize: 15 },
  partnerRow: { flexDirection: 'row', alignItems: 'center' },
  partnerInfo: { flex: 1, marginLeft: spacing.lg },
  partnerNameRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs, gap: spacing.sm },
  boundBadge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm, borderWidth: 1 },
  boundBadgeText: { fontSize: 11, fontWeight: '600' },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.sm },
  settingDivider: { height: 1, marginVertical: spacing.md },
  myPostsRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.md },
  myPostsIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  addLink: { fontSize: 15, fontWeight: '600' },
  hintText: { fontSize: 14, textAlign: 'center', paddingVertical: spacing.lg },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl, paddingBottom: spacing.xxxl },
  input: { borderWidth: 1, borderRadius: radius.md, padding: spacing.lg, fontSize: 16, marginBottom: spacing.md },
});

const genderStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs },
  option: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: 12, borderWidth: 1 },
  text: { fontSize: 14 },
});
