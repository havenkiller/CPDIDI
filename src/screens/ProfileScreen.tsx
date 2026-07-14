import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Switch,
  Platform,
  Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useColors, spacing, radius, shadows, HEADER_TOP } from '../theme';
import * as api from '../services/api';
import { AnimatedPressable, FadeInView, SkeletonCard, SkeletonParagraph, PickerModal } from '../components';
import { Card } from '../components/Card';
import { Ionicons } from '../utils/icons';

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
      <View style={[styles.emptyContainer, { backgroundColor: colors.bg }]}>
        <Text style={styles.emptyIcon}>🔒</Text>
        <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>请先登录</Text>
        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>登录后查看和管理个人中心</Text>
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
      <View style={[styles.emptyContainer, { backgroundColor: colors.bg }]}>
        <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>加载失败</Text>
        <TouchableOpacity style={retryStyles.button} onPress={loadData}>
          <Text style={retryStyles.text}>重新加载</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bgSecondary }]} contentContainerStyle={styles.content}>
      {/* Header — Avatar prominence */}
      <View style={styles.header}>
        <View style={styles.avatarOuter}>
          <View style={[styles.avatarRing, { borderColor: colors.primary + '30' }]} />
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{profile.nickname ? profile.nickname.charAt(0).toUpperCase() : '?'}</Text>
          </View>
        </View>
        <Text style={[styles.nickname, { color: colors.textPrimary }]}>{profile.nickname}</Text>
        <Text style={[styles.email, { color: colors.textSecondary }]}>{profile.email}</Text>
      </View>

      {/* Personal Info Card */}
      <FadeInView delay={100}>
        <Card style={styles.cardGap}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>个人信息</Text>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>MBTI 类型</Text>
            <PickerModal value={editMBTI} onChange={setEditMBTI} options={MBTI_TYPES} placeholder="选择 MBTI" variant="bg" showArrow minWidth={100} />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>星座</Text>
            <PickerModal value={editZodiac} onChange={setEditZodiac} options={ZODIAC_SIGNS} placeholder="选择星座" variant="bg" showArrow minWidth={100} />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>性别</Text>
            <GenderToggle value={editGender} onChange={setEditGender} colors={colors} />
          </View>
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          {partner ? (
            <View>
              <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>对方的信息</Text>
              <Text style={[styles.partnerHint, { color: colors.textSecondary }]}>已绑定伴侣 {partner.nickname}，对方的信息会自动从其资料同步</Text>
              <View style={styles.fieldRow}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>对方 MBTI</Text>
                <Text style={[styles.fieldValue, { color: colors.textPrimary }]}>{partner.mbti || '未设置'}</Text>
              </View>
              <View style={styles.fieldRow}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>对方星座</Text>
                <Text style={[styles.fieldValue, { color: colors.textPrimary }]}>{partner.zodiac || '未设置'}</Text>
              </View>
              <View style={styles.fieldRow}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>对方性别</Text>
                <Text style={[styles.fieldValue, { color: colors.textPrimary }]}>{partner.gender || '未设置'}</Text>
              </View>
            </View>
          ) : (
            <View>
              <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>对方的信息（自动填充分析表单）</Text>
              <Text style={[styles.partnerHint, { color: colors.textSecondary }]}>填写伴侣的信息后，分析表单会自动填充</Text>
              <View style={styles.fieldRow}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>对方 MBTI</Text>
                <PickerModal value={editPartnerMBTI} onChange={setEditPartnerMBTI} options={MBTI_TYPES} placeholder="选择 MBTI" variant="bg" showArrow minWidth={100} />
              </View>
              <View style={styles.fieldRow}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>对方星座</Text>
                <PickerModal value={editPartnerZodiac} onChange={setEditPartnerZodiac} options={ZODIAC_SIGNS} placeholder="选择星座" variant="bg" showArrow minWidth={100} />
              </View>
              <View style={styles.fieldRow}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>对方性别</Text>
                <GenderToggle value={editPartnerGender} onChange={setEditPartnerGender} colors={colors} />
              </View>
            </View>
          )}
          <AnimatedPressable style={[styles.saveButton, { backgroundColor: colors.primary }, saving && styles.buttonDisabled]} onPress={handleSaveProfile} disabled={saving} pressScale={0.97}>
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveButtonText}>保存修改</Text>}
          </AnimatedPressable>
        </Card>
      </FadeInView>

      {/* Partner Binding Card */}
      <FadeInView delay={200}>
        <Card style={styles.cardGap}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>伴侣绑定</Text>
        {partner ? (
          <View>
            <View style={styles.partnerRow}>
              <View style={[styles.partnerAvatar, { backgroundColor: colors.secondary }]}>
                <Text style={styles.partnerAvatarText}>{partner.nickname.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={styles.partnerInfo}>
                <View style={styles.partnerNameRow}>
                  <Text style={[styles.partnerNickname, { color: colors.textPrimary }]}>{partner.nickname}</Text>
                  <View style={[styles.boundBadge, { backgroundColor: colors.success + '20', borderColor: colors.success + '40' }]}>
                    <Text style={[styles.boundBadgeText, { color: colors.success }]}>已绑定</Text>
                  </View>
                </View>
                <Text style={[styles.partnerDetail, { color: colors.textSecondary }]}>
                  {[partner.mbti, partner.zodiac, partner.gender].filter(Boolean).join(' · ') || '暂未填写详细信息'}
                </Text>
              </View>
            </View>
          </View>
        ) : (
          <View>
            <Text style={[styles.partnerHint, { color: colors.textSecondary }]}>与伴侣绑定后，可以生成专属的关系分析和建议</Text>
            <View style={styles.inviteSection}>
              {inviteCode ? (
                <View style={[styles.codeDisplay, { backgroundColor: colors.primaryLight }]}>
                  <Text style={[styles.codeLabel, { color: colors.textSecondary }]}>你的邀请码</Text>
                  <TouchableOpacity onPress={handleCopyCode}>
                    <Text style={[styles.codeValue, { color: colors.primary }]}>{inviteCode}</Text>
                  </TouchableOpacity>
                  <Text style={[styles.codeHint, { color: colors.textLight }]}>点击复制邀请码，分享给伴侣</Text>
                </View>
              ) : (
                <TouchableOpacity style={[styles.generateButton, { borderColor: colors.primary }]} onPress={handleGenerateInvite} disabled={generatingCode}>
                  {generatingCode ? <ActivityIndicator color={colors.primary} /> : <Text style={[styles.generateButtonText, { color: colors.primary }]}>生成邀请码</Text>}
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.dividerRow}>
              <View style={[styles.dividerLine, { backgroundColor: colors.divider }]} />
              <Text style={[styles.dividerText, { color: colors.textLight }]}>或</Text>
              <View style={[styles.dividerLine, { backgroundColor: colors.divider }]} />
            </View>
            <View style={styles.bindSection}>
              <Text style={[styles.bindLabel, { color: colors.textSecondary }]}>输入伴侣的邀请码</Text>
              <View style={styles.bindInputRow}>
                <TextInput style={[styles.bindTextInput, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg }]} placeholder="邀请码" placeholderTextColor={colors.textLight} value={inputCode} onChangeText={setInputCode} autoCapitalize="characters" />
                <TouchableOpacity style={[styles.bindButton, { backgroundColor: colors.secondary }, (!inputCode.trim() || bindingCode) && styles.buttonDisabled]} onPress={handleBindCode} disabled={!inputCode.trim() || bindingCode}>
                  {bindingCode ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.bindButtonText}>绑定</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </Card>
    </FadeInView>

      {/* Anniversaries */}
      <FadeInView delay={300}>
        <Card style={styles.cardGap}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>💕 纪念日</Text>
            <TouchableOpacity onPress={() => setShowAnniModal(true)}>
              <Text style={[styles.addLink, { color: colors.primary }]}>+ 添加</Text>
            </TouchableOpacity>
          </View>
          {anniversaries.length === 0 ? (
            <Text style={[styles.hintText, { color: colors.textSecondary }]}>还没有纪念日</Text>
          ) : (
            anniversaries.map(a => (
              <View key={a.id} style={[styles.anniItem, { borderBottomColor: colors.divider }]}>
                <View>
                  <Text style={[styles.anniName, { color: colors.textPrimary }]}>{a.name}</Text>
                  <Text style={[styles.anniMeta, { color: colors.textSecondary }]}>距今 {a.days_since} 天 · 下一个在 {a.days_until} 天后</Text>
                </View>
                <AnimatedPressable onPress={() => { api.anniversaries.delete(a.id).then(() => setAnniversaries(prev => prev.filter(x => x.id !== a.id))); }} pressScale={0.95}>
                  <Text style={[styles.anniDelete, { color: colors.error }]}>删除</Text>
                </AnimatedPressable>
              </View>
            ))
          )}
        </Card>
      </FadeInView>

      {/* Settings Card */}
      <FadeInView delay={400}>
        <Card style={styles.cardGap}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>设置</Text>
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>通知设置</Text>
            <Switch value={notificationsOn} onValueChange={setNotificationsOn} trackColor={{ false: colors.border, true: colors.primaryLight }} thumbColor={notificationsOn ? colors.primary : '#f4f3f4'} />
          </View>
          <View style={[styles.settingDivider, { backgroundColor: colors.divider }]} />
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>版本信息</Text>
            <Text style={[styles.settingValue, { color: colors.textLight }]}>v1.0.0</Text>
          </View>
        </Card>
      </FadeInView>

      {/* My Posts shortcut */}
      <FadeInView delay={450}>
        <Card borderless style={styles.cardGap}>
          <TouchableOpacity
            style={styles.myPostsRow}
            onPress={() => navigation.navigate('MyPosts')}
            activeOpacity={0.7}
          >
            <View style={[styles.myPostsIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="file-tray-full-outline" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.myPostsLabel, { color: colors.textPrimary }]}>我的动态</Text>
              <Text style={[styles.myPostsHint, { color: colors.textSecondary }]}>查看和管理你发布的内容</Text>
            </View>
            <Ionicons name="chevron-forward-outline" size={20} color={colors.textLight} />
          </TouchableOpacity>
        </Card>
      </FadeInView>

      <FadeInView delay={500}>
        <AnimatedPressable style={styles.logoutButton} onPress={handleLogout} pressScale={0.97}>
          <Text style={[styles.logoutButtonText, { color: colors.error }]}>退出登录</Text>
        </AnimatedPressable>
      </FadeInView>

      <View style={{ height: 60 }} />

      {/* Add Anniversary Modal */}
      <Modal visible={showAnniModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>添加纪念日</Text>
            <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bgSecondary }]} placeholder="名称（如：在一起）" placeholderTextColor={colors.textLight} value={anniName} onChangeText={setAnniName} />
            <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bgSecondary }]} placeholder="日期（YYYY-MM-DD）" placeholderTextColor={colors.textLight} value={anniDate} onChangeText={setAnniDate} />
            <TouchableOpacity style={[styles.saveButton, { backgroundColor: colors.primary }]} onPress={async () => {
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
            }} disabled={anniSaving}>
              {anniSaving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveButtonText}>保存</Text>}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowAnniModal(false)}>
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>取消</Text>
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

const retryStyles = StyleSheet.create({
  button: { marginTop: spacing.lg, backgroundColor: '#E8735A', paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: 12 },
  text: { fontSize: 15, fontWeight: '600', color: '#fff' },
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.xl, paddingTop: HEADER_TOP },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  emptyIcon: { fontSize: 48, marginBottom: spacing.lg },
  emptyTitle: { fontSize: 20, fontWeight: '600', marginBottom: spacing.sm },
  emptySubtitle: { fontSize: 14 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontSize: 14, marginTop: spacing.md },
  header: { alignItems: 'center', paddingVertical: spacing.xl, marginBottom: spacing.lg },
  avatarOuter: { position: 'relative', width: 110, height: 110, marginBottom: spacing.lg, alignItems: 'center', justifyContent: 'center' },
  avatarRing: { position: 'absolute', width: 110, height: 110, borderRadius: 55, borderWidth: 3 },
  avatar: { width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center', ...shadows.md },
  avatarText: { fontSize: 36, fontWeight: '700', color: '#fff' },
  nickname: { fontSize: 22, fontWeight: '700', marginBottom: spacing.xs },
  email: { fontSize: 14 },
  cardGap: { marginBottom: spacing.lg },
  cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: spacing.xl },
  fieldRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg, zIndex: 10 },
  fieldValue: { fontSize: 15, paddingVertical: spacing.sm },
  fieldLabel: { fontSize: 15, flex: 1 },
  saveButton: { borderRadius: 12, padding: spacing.md, alignItems: 'center', marginTop: spacing.md, ...shadows.sm },
  buttonDisabled: { opacity: 0.5 },
  saveButtonText: { fontSize: 16, fontWeight: '600', color: '#fff' },
  partnerHint: { fontSize: 14, lineHeight: 22, marginBottom: spacing.xl },
  inviteSection: { alignItems: 'center', marginBottom: spacing.xl },
  generateButton: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderStyle: 'dashed' },
  generateButtonText: { fontSize: 16, fontWeight: '600' },
  codeDisplay: { alignItems: 'center', borderRadius: 12, padding: spacing.lg, width: '100%' },
  codeLabel: { fontSize: 13, marginBottom: spacing.sm },
  codeValue: { fontSize: 28, fontWeight: '700', letterSpacing: 4, marginBottom: spacing.sm },
  codeHint: { fontSize: 12 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xl },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { marginHorizontal: spacing.md, fontSize: 13 },
  bindSection: {},
  bindLabel: { fontSize: 14, marginBottom: spacing.sm },
  bindInputRow: { flexDirection: 'row', gap: spacing.sm },
  bindTextInput: { flex: 1, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, fontSize: 15 },
  bindButton: { borderRadius: 12, paddingHorizontal: spacing.xl, justifyContent: 'center', alignItems: 'center' },
  bindButtonText: { fontSize: 15, fontWeight: '600', color: '#fff' },
  partnerRow: { flexDirection: 'row', alignItems: 'center' },
  partnerAvatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginRight: spacing.lg },
  partnerAvatarText: { fontSize: 22, fontWeight: '700', color: '#fff' },
  partnerInfo: { flex: 1 },
  partnerNameRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs, gap: spacing.sm },
  partnerNickname: { fontSize: 16, fontWeight: '600' },
  boundBadge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm, borderWidth: 1 },
  boundBadgeText: { fontSize: 11, fontWeight: '600' },
  partnerDetail: { fontSize: 13 },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.sm },
  settingLabel: { fontSize: 15 },
  settingValue: { fontSize: 14 },
  divider: { height: 1, marginVertical: spacing.lg },
  sectionSubtitle: { fontSize: 14, fontWeight: '600', marginBottom: spacing.md },
  settingDivider: { height: 1, marginVertical: spacing.md },
  logoutButton: { alignItems: 'center', padding: spacing.lg, marginTop: spacing.lg },
  logoutButtonText: { fontSize: 16, fontWeight: '600' },
  myPostsRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.md },
  myPostsIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  myPostsLabel: { fontSize: 16, fontWeight: '600' },
  myPostsHint: { fontSize: 13, marginTop: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  addLink: { fontSize: 15, fontWeight: '600' },
  hintText: { fontSize: 14, textAlign: 'center', paddingVertical: spacing.lg },
  anniItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.md, borderBottomWidth: 1 },
  anniName: { fontSize: 16, fontWeight: '600' },
  anniMeta: { fontSize: 13, marginTop: 2 },
  anniDelete: { fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl, paddingBottom: spacing.xxxl },
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: spacing.xl, textAlign: 'center' },
  input: { borderWidth: 1, borderRadius: radius.md, padding: spacing.lg, fontSize: 16, marginBottom: spacing.md },
  cancelText: { textAlign: 'center', marginTop: spacing.lg, fontSize: 14 },
});

const genderStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs },
  option: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: 12, borderWidth: 1 },
  text: { fontSize: 14 },
});
