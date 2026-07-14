import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useColors, createTypography, spacing, radius } from '../theme';
import * as api from '../services/api';
import { FadeInView, Card, Button } from '../components';
import { Icon } from '../utils/icons';
import { globalStyles } from '../theme/globalStyles';

export default function AuthScreen({ onAuth }: { onAuth: () => void }) {
  const colors = useColors();
  const typo = createTypography(colors);

  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [step, setStep] = useState(0);

  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [account, setAccount] = useState('');
  const [emailMasked, setEmailMasked] = useState('');
  const [emailFull, setEmailFull] = useState('');

  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startCountdown = () => {
    setCountdown(60);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  };

  const handleSendCode = async () => {
    if (!email.trim()) {
      setError('请输入邮箱');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const purpose = mode === 'register' ? 'register' : 'reset_password';
      await api.auth.sendCode(email.trim(), purpose);
      startCountdown();
      setStep(mode === 'register' ? 1 : 2);
    } catch (e: any) {
      setError(e.message || '发送失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!verificationCode.trim()) { setError('请输入验证码'); return; }
    if (!password.trim()) { setError('请设置密码'); return; }
    if (password.length < 6) { setError('密码至少 6 位'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await api.auth.register({
        nickname: nickname.trim() || email.split('@')[0],
        email: email.trim(),
        password,
        verification_code: verificationCode.trim(),
      });
      api.setToken(res.access_token);
      onAuth();
    } catch (e: any) {
      setError(e.message || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  const handleLookupAccount = async () => {
    if (!account.trim()) {
      setError('请输入你的账号（昵称或邮箱）');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.auth.lookupAccount(account.trim());
      setEmailMasked(res.email_masked);
      setEmailFull(res.email_full);
      setStep(1);
    } catch (e: any) {
      setError(e.message || '未找到该账号');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!verificationCode.trim()) { setError('请输入验证码'); return; }
    if (!password.trim()) { setError('请输入新密码'); return; }
    if (password.length < 6) { setError('密码至少 6 位'); return; }
    if (password !== confirmPassword) { setError('两次密码输入不一致'); return; }
    setLoading(true);
    setError('');
    try {
      await api.auth.resetPassword(emailFull, verificationCode.trim(), password);
      switchMode('login');
    } catch (e: any) {
      setError(e.message || '重置失败');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.auth.login({ email: email.trim(), password });
      api.setToken(res.access_token);
      onAuth();
    } catch (e: any) {
      setError(e.message || '登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (newMode: 'login' | 'register' | 'reset') => {
    setMode(newMode);
    setStep(0);
    setError('');
    setVerificationCode('');
    setPassword('');
    setConfirmPassword('');
    setNickname('');
    setAccount('');
    setEmailMasked('');
    setEmailFull('');
    if (timerRef.current) clearInterval(timerRef.current);
    setCountdown(0);
  };

  const tabs = [
    { key: 'login' as const, label: '登录' },
    { key: 'register' as const, label: '注册' },
    { key: 'reset' as const, label: '找回密码' },
  ];

  return (
    <KeyboardAvoidingView
      style={[globalStyles.fill, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <FadeInView>
          <View style={styles.brand}>
            <Icon name="heart" size={48} color={colors.primary} />
            <Text style={typo.heroTitle}>CPdidi</Text>
            <Text style={typo.heroSubtitle}>情感分析</Text>
            <Text style={[typo.bodySecondary, { textAlign: 'center', marginTop: spacing.sm }]}>
              {mode === 'login' && '登录后使用 AI 分析功能'}
              {mode === 'register' && '注册账号，开启关系洞察'}
              {mode === 'reset' && '找回密码'}
            </Text>
          </View>
        </FadeInView>

        {/* Mode Tabs */}
        <View style={styles.tabRow}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tab,
                mode === tab.key && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
              ]}
              onPress={() => switchMode(tab.key)}
            >
              <Text
                style={[
                  typo.label,
                  { color: mode === tab.key ? colors.primary : colors.textSecondary },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <FadeInView delay={200}>
          <Card variant="outlined">
            {mode === 'login' && (
              <>
                <TextInput
                  style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg }]}
                  placeholder="邮箱"
                  placeholderTextColor={colors.textLight}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
                <TextInput
                  style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg }]}
                  placeholder="密码"
                  placeholderTextColor={colors.textLight}
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
                {error ? <Text style={[typo.caption, { color: colors.error, textAlign: 'center', marginBottom: spacing.sm }]}>{error}</Text> : null}
                <Button variant="primary" title="登录" onPress={handleLogin} loading={loading} disabled={loading} />
                <TouchableOpacity style={styles.forgotLink} onPress={() => switchMode('reset')}>
                  <Text style={[typo.label, { color: colors.secondary }]}>忘记密码？</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => switchMode('register')}>
                  <Text style={[typo.label, { color: colors.secondary, textAlign: 'center', marginTop: spacing.md }]}>没有账号？去注册</Text>
                </TouchableOpacity>
              </>
            )}

            {mode === 'register' && (
              <>
                {step === 0 && (
                  <>
                    <Text style={[typo.cardTitle, { textAlign: 'center', marginBottom: spacing.sm }]}>Step 1/2 · 验证邮箱</Text>
                    <TextInput
                      style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg }]}
                      placeholder="邮箱"
                      placeholderTextColor={colors.textLight}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      value={email}
                      onChangeText={setEmail}
                    />
                    {error ? <Text style={[typo.caption, { color: colors.error, textAlign: 'center', marginBottom: spacing.sm }]}>{error}</Text> : null}
                    <Button
                      variant="primary"
                      title={countdown > 0 ? `重新发送(${countdown}s)` : '发送验证码'}
                      onPress={handleSendCode}
                      loading={loading}
                      disabled={loading || countdown > 0}
                    />
                    <TouchableOpacity onPress={() => switchMode('login')}>
                      <Text style={[typo.label, { color: colors.secondary, textAlign: 'center', marginTop: spacing.md }]}>已有账号？去登录</Text>
                    </TouchableOpacity>
                  </>
                )}
                {step === 1 && (
                  <>
                    <Text style={[typo.cardTitle, { textAlign: 'center', marginBottom: spacing.sm }]}>Step 2/2 · 设置账号</Text>
                    <Text style={[typo.caption, { textAlign: 'center', marginBottom: spacing.md, color: colors.textSecondary }]}>验证码已发送至 {email}</Text>
                    <TextInput
                      style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg }]}
                      placeholder="验证码"
                      placeholderTextColor={colors.textLight}
                      keyboardType="number-pad"
                      maxLength={6}
                      value={verificationCode}
                      onChangeText={setVerificationCode}
                    />
                    <TextInput
                      style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg }]}
                      placeholder="昵称（选填）"
                      placeholderTextColor={colors.textLight}
                      value={nickname}
                      onChangeText={setNickname}
                    />
                    <TextInput
                      style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg }]}
                      placeholder="密码（至少 6 位）"
                      placeholderTextColor={colors.textLight}
                      secureTextEntry
                      value={password}
                      onChangeText={setPassword}
                    />
                    {error ? <Text style={[typo.caption, { color: colors.error, textAlign: 'center', marginBottom: spacing.sm }]}>{error}</Text> : null}
                    <Button variant="primary" title="注册" onPress={handleRegister} loading={loading} disabled={loading} />
                    <View style={styles.rowLinks}>
                      <TouchableOpacity onPress={() => { setStep(0); setError(''); }}>
                        <Text style={[typo.label, { color: colors.secondary }]}>返回修改邮箱</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={handleSendCode}>
                        <Text style={[typo.label, { color: colors.secondary }]}>
                          {countdown > 0 ? `重新发送(${countdown}s)` : '重新发送'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </>
            )}

            {mode === 'reset' && (
              <>
                {step === 0 && (
                  <>
                    <Text style={[typo.cardTitle, { textAlign: 'center', marginBottom: spacing.sm }]}>Step 1/3 · 验证身份</Text>
                    <Text style={[typo.caption, { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.md }]}>请输入你的注册账号（昵称或邮箱）</Text>
                    <TextInput
                      style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg }]}
                      placeholder="昵称 或 邮箱"
                      placeholderTextColor={colors.textLight}
                      autoCapitalize="none"
                      value={account}
                      onChangeText={setAccount}
                    />
                    {error ? <Text style={[typo.caption, { color: colors.error, textAlign: 'center', marginBottom: spacing.sm }]}>{error}</Text> : null}
                    <Button variant="primary" title="下一步" onPress={handleLookupAccount} loading={loading} disabled={loading} />
                    <TouchableOpacity onPress={() => switchMode('login')}>
                      <Text style={[typo.label, { color: colors.secondary, textAlign: 'center', marginTop: spacing.md }]}>想起密码了？去登录</Text>
                    </TouchableOpacity>
                  </>
                )}

                {step === 1 && (
                  <>
                    <Text style={[typo.cardTitle, { textAlign: 'center', marginBottom: spacing.sm }]}>Step 2/3 · 邮箱验证</Text>
                    <Text style={[typo.caption, { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.md }]}>
                      已向 {emailMasked} 发送验证码
                    </Text>
                    <View style={[styles.emailBox, { borderColor: colors.border, backgroundColor: colors.bg }]}>
                      <Text style={[styles.emailBoxText, { color: colors.textPrimary }]}>{emailMasked}</Text>
                    </View>
                    {error ? <Text style={[typo.caption, { color: colors.error, textAlign: 'center', marginBottom: spacing.sm }]}>{error}</Text> : null}
                    <Button
                      variant="primary"
                      title={countdown > 0 ? `重新发送(${countdown}s)` : '发送验证码'}
                      onPress={handleSendCode}
                      loading={loading}
                      disabled={loading || countdown > 0}
                    />
                    <View style={styles.rowLinks}>
                      <TouchableOpacity onPress={() => { setStep(0); setError(''); setAccount(''); }}>
                        <Text style={[typo.label, { color: colors.secondary }]}>不是我的账号</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}

                {step === 2 && (
                  <>
                    <Text style={[typo.cardTitle, { textAlign: 'center', marginBottom: spacing.sm }]}>Step 3/3 · 设置新密码</Text>
                    <Text style={[typo.caption, { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.md }]}>验证码已发送至 {emailMasked}</Text>
                    <TextInput
                      style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg }]}
                      placeholder="验证码"
                      placeholderTextColor={colors.textLight}
                      keyboardType="number-pad"
                      maxLength={6}
                      value={verificationCode}
                      onChangeText={setVerificationCode}
                    />
                    <TextInput
                      style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg }]}
                      placeholder="新密码（至少 6 位）"
                      placeholderTextColor={colors.textLight}
                      secureTextEntry
                      value={password}
                      onChangeText={setPassword}
                    />
                    <TextInput
                      style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg }]}
                      placeholder="确认新密码"
                      placeholderTextColor={colors.textLight}
                      secureTextEntry
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                    />
                    {error ? <Text style={[typo.caption, { color: colors.error, textAlign: 'center', marginBottom: spacing.sm }]}>{error}</Text> : null}
                    <Button variant="primary" title="重置密码" onPress={handleResetPassword} loading={loading} disabled={loading} />
                    <View style={styles.rowLinks}>
                      <TouchableOpacity onPress={() => { setStep(1); setError(''); }}>
                        <Text style={[typo.label, { color: colors.secondary }]}>返回</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={handleSendCode}>
                        <Text style={[typo.label, { color: colors.secondary }]}>
                          {countdown > 0 ? `重新发送(${countdown}s)` : '重新发送'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </>
            )}
          </Card>
        </FadeInView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  inner: { flex: 1, justifyContent: 'center', padding: spacing.xl },
  brand: { alignItems: 'center', marginBottom: spacing.xxl },
  input: { borderWidth: 1, borderRadius: 12, padding: spacing.lg, fontSize: 16, marginBottom: spacing.md },
  forgotLink: { marginTop: spacing.md, alignItems: 'center' },
  rowLinks: { flexDirection: 'row', justifyContent: 'space-around', marginTop: spacing.md },
  emailBox: { borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md, alignItems: 'center', borderWidth: 1, borderStyle: 'dashed' },
  emailBoxText: { fontSize: 16, fontWeight: '600' },
  tabRow: { flexDirection: 'row', marginBottom: spacing.lg, marginTop: spacing.sm },
  tab: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm },
});
