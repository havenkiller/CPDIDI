import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useColors, spacing, radius, shadows, HEADER_TOP } from '../theme';
import { Ionicons, MaterialCommunityIcons } from '../utils/icons';
import { ResultBlock, GenderToggle } from '../utils/components';
import * as api from '../services/api';
import { AnimatedPressable, FadeInView, PickerModal } from '../components';

const MBTI_TYPES = ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP'];
const ZODIAC_SIGNS = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座'];

export default function HomeScreen() {
  const colors = useColors();
  const [description, setDescription] = useState('');
  const [selfMBTI, setSelfMBTI] = useState('');
  const [selfZodiac, setSelfZodiac] = useState('');
  const [selfGender, setSelfGender] = useState('');
  const [partnerMBTI, setPartnerMBTI] = useState('');
  const [partnerZodiac, setPartnerZodiac] = useState('');
  const [partnerGender, setPartnerGender] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ root_cause: string; apology_focus: string; action_tips: string } | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [rawResult, setRawResult] = useState<{
    id?: number; description: string; root_cause: string; apology_focus: string; action_tips: string;
    self_mbti?: string; self_zodiac?: string; self_gender?: string;
    partner_mbti?: string; partner_zodiac?: string; partner_gender?: string;
  } | null>(null);
  const [rating, setRating] = useState<'correct' | 'incorrect' | null>(null);
  const [sharing, setSharing] = useState(false);
  const [shareResult, setShareResult] = useState<string | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareType, setShareType] = useState<'anonymous' | 'nickname'>('anonymous');

  useEffect(() => {
    if (!api.getToken()) return;
    api.auth.getProfile().then((profile) => {
      if (profile.mbti) setSelfMBTI(profile.mbti);
      if (profile.zodiac) setSelfZodiac(profile.zodiac);
      if (profile.gender) setSelfGender(profile.gender);
      if (profile.partner_id) {
        api.partner.status().then((p) => {
          if (p) {
            if (p.mbti) setPartnerMBTI(p.mbti);
            if (p.zodiac) setPartnerZodiac(p.zodiac);
            if (p.gender) setPartnerGender(p.gender);
          }
        }).catch(() => {});
      } else {
        if (profile.partner_mbti) setPartnerMBTI(profile.partner_mbti);
        if (profile.partner_zodiac) setPartnerZodiac(profile.partner_zodiac);
        if (profile.partner_gender) setPartnerGender(profile.partner_gender);
      }
    }).catch(() => {});
  }, []);

  const handleAnalyze = async () => {
    if (!description.trim()) return;
    setLoading(true);
    setError('');
    setSaved(false);
    setRawResult(null);
    if (api.getToken()) {
      try {
        const res = await api.conflicts.analyze({
          description: description.trim(),
          self_mbti: selfMBTI || undefined,
          self_zodiac: selfZodiac || undefined,
          self_gender: selfGender || undefined,
          partner_mbti: partnerMBTI || undefined,
          partner_zodiac: partnerZodiac || undefined,
          partner_gender: partnerGender || undefined,
        });
        const r = { root_cause: res.root_cause, apology_focus: res.apology_focus, action_tips: res.action_tips };
        setResult(r);
        setRawResult({
          description: description.trim(),
          root_cause: res.root_cause,
          apology_focus: res.apology_focus,
          action_tips: res.action_tips,
          self_mbti: selfMBTI || undefined,
          self_zodiac: selfZodiac || undefined,
          self_gender: selfGender || undefined,
          partner_mbti: partnerMBTI || undefined,
          partner_zodiac: partnerZodiac || undefined,
          partner_gender: partnerGender || undefined,
        });
        setLoading(false);
        return;
      } catch (e: any) {
        console.log('API call failed:', e.message);
        setError('分析服务暂时不可用，请稍后重试');
        setLoading(false);
      }
    } else {
      setError('请先登录后再使用分析功能');
      setLoading(false);
    }
  };

  const handleSaveToMinefield = async () => {
    if (!rawResult) return;
    try {
      await api.conflicts.save(rawResult);
      setSaved(true);
    } catch (e: any) {
      setError('保存失败：' + (e.message || '请重试'));
    }
  };

  const handleRate = async (rate: 'correct' | 'incorrect') => {
    if (!rawResult) return;
    setLoading(true);
    try {
      let conflictId: number;
      if (!saved) {
        const savedConflict = await api.conflicts.save(rawResult);
        conflictId = savedConflict.id;
        setSaved(true);
      } else if (rawResult.id) {
        conflictId = rawResult.id;
      } else { return; }
      await api.ratings.rate(conflictId, rate);
      setRating(rate);
      if (rate === 'correct') { setShowShareModal(true); }
    } catch (e: any) {
      setError('评价失败：' + (e.message || '请重试'));
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!rawResult) return;
    setSharing(true);
    try {
      let conflictId: number;
      if (!saved) {
        const savedConflict = await api.conflicts.save(rawResult);
        conflictId = savedConflict.id;
        setSaved(true);
      } else if (rawResult.id) {
        conflictId = rawResult.id;
      } else { return; }
      await api.ratings.share(conflictId, shareType, rawResult.description.slice(0, 200));
      setShareResult('分享成功！');
      setShowShareModal(false);
    } catch (e: any) {
      setError('分享失败：' + (e.message || '请重试'));
    } finally {
      setSharing(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bgSecondary }]} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={[styles.eyebrow, { backgroundColor: colors.primaryLight }]}>
          <Text style={[styles.eyebrowText, { color: colors.primary }]}>AI 情感分析</Text>
        </View>
        <Text style={[styles.heroTitle, { color: colors.textPrimary }]}>读懂{'\n'}TA 为什么生气</Text>
        <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
          描述你们的矛盾，AI 从性格、星座、性别多维度分析根本原因
        </Text>
        {!showForm && (
          <AnimatedPressable style={[styles.ctaButton, { backgroundColor: colors.primary }]} onPress={() => setShowForm(true)} pressScale={0.95} hoverScale={1.03} accessibilityLabel="开始分析">
            <Text style={styles.ctaButtonText}>开始分析</Text>
          </AnimatedPressable>
        )}
      </View>

      {showForm && (
        <FadeInView>
          <View style={[styles.formSection, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>描述发生了什么</Text>
            <TextInput
              style={[styles.textInput, { borderBottomColor: colors.border, color: colors.textPrimary }]}
              placeholder="客观地描述事件的经过…"
              placeholderTextColor={colors.textLight}
              multiline
              value={description}
              onChangeText={setDescription}
            />
            <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>你的信息</Text>
            <View style={styles.pickerRow}>
              <PickerModal value={selfMBTI} onChange={setSelfMBTI} options={MBTI_TYPES} placeholder="MBTI" />
              <PickerModal value={selfZodiac} onChange={setSelfZodiac} options={ZODIAC_SIGNS} placeholder="星座" />
              <GenderToggle value={selfGender} onChange={setSelfGender} />
            </View>
            <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>对方的信息</Text>
            <View style={styles.pickerRow}>
              <PickerModal value={partnerMBTI} onChange={setPartnerMBTI} options={MBTI_TYPES} placeholder="MBTI" />
              <PickerModal value={partnerZodiac} onChange={setPartnerZodiac} options={ZODIAC_SIGNS} placeholder="星座" />
              <GenderToggle value={partnerGender} onChange={setPartnerGender} />
            </View>
            {error ? <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text> : null}
            <AnimatedPressable
              style={[styles.submitButton, { backgroundColor: colors.primary }, (!description.trim() || loading) && styles.submitButtonDisabled]}
              onPress={handleAnalyze}
              disabled={!description.trim() || loading}
              pressScale={0.97}
              accessibilityLabel="分析根本原因"
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>分析根本原因</Text>}
            </AnimatedPressable>
          </View>
        </FadeInView>
      )}

      {result && !loading && (
        <View style={styles.resultSection}>
          <FadeInView delay={100}><ResultBlock title="根本原因" content={result.root_cause} color={colors.primary} iconName="search-outline" /></FadeInView>
          <FadeInView delay={250}><ResultBlock title="道歉重点" content={result.apology_focus} color={colors.secondary} iconName="chatbubble-outline" /></FadeInView>
          <FadeInView delay={400}><ResultBlock title="补救行动" content={result.action_tips} color={colors.calm} iconName="target" /></FadeInView>
          {!saved ? (
            <AnimatedPressable style={[styles.saveBtn, { backgroundColor: colors.secondary }]} onPress={handleSaveToMinefield} pressScale={0.97} accessibilityLabel="添加到雷区">
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="archive-outline" size={18} color="#fff" />
                <Text style={styles.saveBtnText}>添加到雷区</Text>
              </View>
            </AnimatedPressable>
          ) : (
            <FadeInView delay={150}>
              <View style={[styles.savedBadge, { backgroundColor: colors.success + '15', borderColor: colors.success }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                  <Text style={[styles.savedText, { color: colors.success }]}>已添加到雷区</Text>
                </View>
              </View>
            </FadeInView>
          )}
          {saved && !rating && (
            <FadeInView delay={250}>
              <View style={styles.ratingSection}>
                <Text style={[styles.ratingPrompt, { color: colors.textSecondary }]}>这个分析结果准确吗？</Text>
                <View style={styles.ratingRow}>
                  <AnimatedPressable style={[styles.ratingBtn, { borderColor: colors.border, backgroundColor: colors.success + '20' }]} onPress={() => handleRate('correct')} pressScale={0.95} accessibilityLabel="评价为准确">
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ionicons name="thumbs-up-outline" size={16} color={colors.success} />
                      <Text style={[styles.ratingBtnText, { color: colors.success }]}>准确</Text>
                    </View>
                  </AnimatedPressable>
                  <AnimatedPressable style={[styles.ratingBtn, { borderColor: colors.border, backgroundColor: colors.error + '20' }]} onPress={() => handleRate('incorrect')} pressScale={0.95} accessibilityLabel="评价为不准确">
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ionicons name="thumbs-down-outline" size={16} color={colors.error} />
                      <Text style={[styles.ratingBtnText, { color: colors.error }]}>不准确</Text>
                    </View>
                  </AnimatedPressable>
                </View>
              </View>
            </FadeInView>
          )}
          {rating && (
            <FadeInView delay={150}>
              <View style={[styles.ratingSection, { backgroundColor: colors.success + '15', borderRadius: radius.md, padding: spacing.lg }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <Ionicons name={rating === 'correct' ? 'checkmark-circle' : 'checkmark-circle'} size={16} color={rating === 'correct' ? colors.success : colors.textSecondary} />
                  <Text style={[styles.ratingPrompt, { marginBottom: 0, textAlign: 'center', color: rating === 'correct' ? colors.success : colors.textSecondary }]}>
                    {rating === 'correct' ? '感谢反馈！' : '已记录'}
                  </Text>
                </View>
              </View>
            </FadeInView>
          )}
          <Modal visible={showShareModal} transparent animationType="fade">
            <View style={shareStyles.overlay}>
              <View style={[shareStyles.sheet, { backgroundColor: colors.card }]}>
                <Text style={[shareStyles.title, { color: colors.textPrimary }]}>分享到广场</Text>
                <Text style={[shareStyles.desc, { color: colors.textSecondary }]}>帮助更多情侣了解彼此</Text>
                <AnimatedPressable style={[shareStyles.option, { backgroundColor: colors.bg, borderColor: colors.border }, shareType === 'anonymous' && { borderColor: colors.primary, backgroundColor: colors.primaryLight }]} onPress={() => setShareType('anonymous')} pressScale={0.97} accessibilityLabel="匿名分享">
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="eye-off-outline" size={18} color={colors.textPrimary} />
                    <Text style={[shareStyles.optionTitle, { color: colors.textPrimary }]}>匿名分享</Text>
                  </View>
                  <Text style={[shareStyles.optionDesc, { color: colors.textSecondary }]}>不显示你的昵称</Text>
                </AnimatedPressable>
                <AnimatedPressable style={[shareStyles.option, { backgroundColor: colors.bg, borderColor: colors.border }, shareType === 'nickname' && { borderColor: colors.primary, backgroundColor: colors.primaryLight }]} onPress={() => setShareType('nickname')} pressScale={0.97} accessibilityLabel="显示昵称分享">
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="person-outline" size={18} color={colors.textPrimary} />
                    <Text style={[shareStyles.optionTitle, { color: colors.textPrimary }]}>显示昵称</Text>
                  </View>
                  <Text style={[shareStyles.optionDesc, { color: colors.textSecondary }]}>其他用户可以看到你的昵称</Text>
                </AnimatedPressable>
                <AnimatedPressable style={[shareStyles.confirmBtn, { backgroundColor: colors.primary }]} onPress={handleShare} disabled={sharing} pressScale={0.97} accessibilityLabel="确认分享">
                  {sharing ? <ActivityIndicator color="#fff" /> : (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ionicons name="share-outline" size={18} color="#fff" />
                      <Text style={styles.saveBtnText}>分享</Text>
                    </View>
                  )}
                </AnimatedPressable>
                <TouchableOpacity onPress={() => setShowShareModal(false)} accessibilityLabel="暂时不分享">
                  <Text style={[shareStyles.cancelText, { color: colors.textSecondary }]}>暂时不分享</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </View>
      )}
      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.xl },
  hero: { paddingTop: HEADER_TOP + spacing.lg, paddingBottom: spacing.xxl },
  eyebrow: { alignSelf: 'flex-start', paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.full, marginBottom: spacing.md },
  eyebrowText: { fontSize: 12, fontWeight: '600', letterSpacing: 0.5 },
  heroTitle: { fontSize: 34, fontWeight: '700', lineHeight: 44 },
  heroSubtitle: { fontSize: 16, lineHeight: 24, marginTop: spacing.sm, paddingRight: spacing.xxl },
  ctaButton: { paddingHorizontal: spacing.xxl, paddingVertical: spacing.lg + 2, borderRadius: 14, marginTop: spacing.xl, alignSelf: 'flex-start', ...shadows.md },
  ctaButtonText: { fontSize: 17, fontWeight: '600', color: '#fff' },
  formSection: { borderRadius: 16, padding: spacing.xl, marginBottom: spacing.xl, ...shadows.sm },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: spacing.md },
  sectionSubtitle: { fontSize: 14, fontWeight: '600', marginTop: spacing.lg, marginBottom: spacing.sm },
  textInput: { borderBottomWidth: 1, paddingVertical: spacing.md, fontSize: 15, lineHeight: 22, minHeight: 100, textAlignVertical: 'top' },
  pickerRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  errorText: { fontSize: 13, marginTop: spacing.sm },
  submitButton: { borderRadius: 14, padding: spacing.lg, alignItems: 'center', marginTop: spacing.xl },
  saveBtn: { borderRadius: 14, padding: spacing.lg, alignItems: 'center', marginTop: spacing.lg },
  saveBtnText: { fontSize: 16, fontWeight: '600', color: '#fff' },
  savedBadge: { borderRadius: 14, padding: spacing.lg, alignItems: 'center', marginTop: spacing.lg, borderWidth: 1 },
  savedText: { fontSize: 15, fontWeight: '600' },
  submitButtonDisabled: { opacity: 0.5 },
  submitButtonText: { fontSize: 17, fontWeight: '600', color: '#fff' },
  resultSection: { gap: spacing.lg },
  ratingSection: { marginTop: spacing.lg },
  ratingPrompt: { fontSize: 14, marginBottom: spacing.sm, textAlign: 'center' },
  ratingRow: { flexDirection: 'row', gap: spacing.md, justifyContent: 'center' },
  ratingBtn: { flex: 1, paddingVertical: spacing.md, borderRadius: 14, alignItems: 'center', borderWidth: 1 },
  ratingBtnText: { fontSize: 15, fontWeight: '600' },
});

const shareStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl, paddingBottom: spacing.xxxl },
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center', marginBottom: spacing.xs },
  desc: { fontSize: 14, textAlign: 'center', marginBottom: spacing.xl },
  option: { borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.sm, borderWidth: 1 },
  optionTitle: { fontSize: 16, fontWeight: '600' },
  optionDesc: { fontSize: 13, marginTop: spacing.xs },
  confirmBtn: { borderRadius: radius.md, padding: spacing.lg, alignItems: 'center', marginTop: spacing.md },
  confirmText: { fontSize: 17, fontWeight: '600', color: '#fff' },
  cancelText: { textAlign: 'center', marginTop: spacing.lg, fontSize: 14 },
});
