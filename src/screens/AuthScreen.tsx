import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useColors, spacing, radius, shadows, HEADER_TOP } from '../theme';
import * as api from '../services/api';
import { AnimatedPressable, FadeInView } from '../components';

export default function AuthScreen({ onAuth }: { onAuth: () => void }) {
  const colors = useColors();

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

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bgSecondary }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <FadeInView>
          <View style={styles.brand}>
            <View style={[styles.logoWrap, { backgroundColor: colors.primaryLight }]}>
              <Text style={styles.logo}>💕</Text>
            </View>
            <Text style={[styles.brandTag, { color: colors.primary }]}>CPdidi</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>情感分析</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {mode === 'login' && '登录后使用 AI 分析功能'}
              {mode === 'register' && '注册账号，开启关系洞察'}
              {mode === 'reset' && '找回密码'}
            </Text>
          </View>
        </FadeInView>

        <FadeInView delay={200}>
        <View style={[styles.card, { backgroundColor: colors.card }, shadows.md]}>
          {mode === 'login' && (
            <>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bgSecondary }]}
                placeholder="邮箱"
                placeholderTextColor={colors.textLight}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bgSecondary }]}
                placeholder="密码"
                placeholderTextColor={colors.textLight}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
              <AnimatedPressable
                style={[styles.button, { backgroundColor: colors.primary }, loading && styles.buttonDisabled]}
                onPress={handleLogin}
                disabled={loading}
                pressScale={0.97}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>登录</Text>}
              </AnimatedPressable>
              <TouchableOpacity style={styles.forgotLink} onPress={() => switchMode('reset')}>
                <Text style={[styles.forgotText, { color: colors.secondary }]}>忘记密码？</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => switchMode('register')}>
                <Text style={[styles.switchText, { color: colors.secondary }]}>没有账号？去注册</Text>
              </TouchableOpacity>
            </>
          )}

          {mode === 'register' && (
            <>
              {step === 0 && (
                <>
                  <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>Step 1/2 · 验证邮箱</Text>
                  <TextInput
                    style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bgSecondary }]}
                    placeholder="邮箱"
                    placeholderTextColor={colors.textLight}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />
                  {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
                  <AnimatedPressable
                    style={[styles.button, { backgroundColor: colors.primary }, (loading || countdown > 0) && styles.buttonDisabled]}
                    onPress={handleSendCode}
                    disabled={loading || countdown > 0}
                    pressScale={0.97}
                  >
                    {loading ? <ActivityIndicator color="#fff" /> : (
                      <Text style={styles.buttonText}>
                        {countdown > 0 ? `重新发送(${countdown}s)` : '发送验证码'}
                      </Text>
                    )}
                  </AnimatedPressable>
                  <TouchableOpacity onPress={() => switchMode('login')}>
                    <Text style={[styles.switchText, { color: colors.secondary }]}>已有账号？去登录</Text>
                  </TouchableOpacity>
                </>
              )}
              {step === 1 && (
                <>
                  <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>Step 2/2 · 设置账号</Text>
                  <Text style={[styles.stepHint, { color: colors.textSecondary }]}>验证码已发送至 {email}</Text>
                  <TextInput
                    style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bgSecondary }]}
                    placeholder="验证码"
                    placeholderTextColor={colors.textLight}
                    keyboardType="number-pad"
                    maxLength={6}
                    value={verificationCode}
                    onChangeText={setVerificationCode}
                  />
                  <TextInput
                    style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bgSecondary }]}
                    placeholder="昵称（选填）"
                    placeholderTextColor={colors.textLight}
                    value={nickname}
                    onChangeText={setNickname}
                  />
                  <TextInput
                    style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bgSecondary }]}
                    placeholder="密码（至少 6 位）"
                    placeholderTextColor={colors.textLight}
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                  />
                  {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
                  <AnimatedPressable
                    style={[styles.button, { backgroundColor: colors.primary }, loading && styles.buttonDisabled]}
                    onPress={handleRegister}
                    disabled={loading}
                    pressScale={0.97}
                  >
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>注册</Text>}
                  </AnimatedPressable>
                  <View style={styles.rowLinks}>
                    <TouchableOpacity onPress={() => { setStep(0); setError(''); }}>
                      <Text style={[styles.switchText, { color: colors.secondary }]}>返回修改邮箱</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleSendCode}>
                      <Text style={[styles.switchText, { color: colors.secondary }]}>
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
                  <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>Step 1/3 · 验证身份</Text>
                  <Text style={[styles.stepHint, { color: colors.textSecondary }]}>请输入你的注册账号（昵称或邮箱）</Text>
                  <TextInput
                    style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bgSecondary }]}
                    placeholder="昵称 或 邮箱"
                    placeholderTextColor={colors.textLight}
                    autoCapitalize="none"
                    value={account}
                    onChangeText={setAccount}
                  />
                  {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
                  <AnimatedPressable
                    style={[styles.button, { backgroundColor: colors.primary }, loading && styles.buttonDisabled]}
                    onPress={handleLookupAccount}
                    disabled={loading}
                    pressScale={0.97}
                  >
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>下一步</Text>}
                  </AnimatedPressable>
                  <TouchableOpacity onPress={() => switchMode('login')}>
                    <Text style={[styles.switchText, { color: colors.secondary }]}>想起密码了？去登录</Text>
                  </TouchableOpacity>
                </>
              )}

              {step === 1 && (
                <>
                  <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>Step 2/3 · 邮箱验证</Text>
                  <Text style={[styles.stepHint, { color: colors.textSecondary }]}>
                    已向 {emailMasked} 发送验证码
                  </Text>
                  <View style={[styles.emailBox, { borderColor: colors.border, backgroundColor: colors.bg }]}>
                    <Text style={[styles.emailBoxText, { color: colors.textPrimary }]}>{emailMasked}</Text>
                  </View>
                  {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
                  <AnimatedPressable
                    style={[styles.button, { backgroundColor: colors.primary }, (loading || countdown > 0) && styles.buttonDisabled]}
                    onPress={handleSendCode}
                    disabled={loading || countdown > 0}
                    pressScale={0.97}
                  >
                    {loading ? <ActivityIndicator color="#fff" /> : (
                      <Text style={styles.buttonText}>
                        {countdown > 0 ? `重新发送(${countdown}s)` : '发送验证码'}
                      </Text>
                    )}
                  </AnimatedPressable>
                  <View style={styles.rowLinks}>
                    <TouchableOpacity onPress={() => { setStep(0); setError(''); setAccount(''); }}>
                      <Text style={[styles.switchText, { color: colors.secondary }]}>不是我的账号</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}

              {step === 2 && (
                <>
                  <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>Step 3/3 · 设置新密码</Text>
                  <Text style={[styles.stepHint, { color: colors.textSecondary }]}>验证码已发送至 {emailMasked}</Text>
                  <TextInput
                    style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bgSecondary }]}
                    placeholder="验证码"
                    placeholderTextColor={colors.textLight}
                    keyboardType="number-pad"
                    maxLength={6}
                    value={verificationCode}
                    onChangeText={setVerificationCode}
                  />
                  <TextInput
                    style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bgSecondary }]}
                    placeholder="新密码（至少 6 位）"
                    placeholderTextColor={colors.textLight}
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TextInput
                    style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bgSecondary }]}
                    placeholder="确认新密码"
                    placeholderTextColor={colors.textLight}
                    secureTextEntry
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                  />
                  {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
                  <AnimatedPressable
                    style={[styles.button, { backgroundColor: colors.primary }, loading && styles.buttonDisabled]}
                    onPress={handleResetPassword}
                    disabled={loading}
                    pressScale={0.97}
                  >
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>重置密码</Text>}
                  </AnimatedPressable>
                  <View style={styles.rowLinks}>
                    <TouchableOpacity onPress={() => { setStep(1); setError(''); }}>
                      <Text style={[styles.switchText, { color: colors.secondary }]}>返回</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleSendCode}>
                      <Text style={[styles.switchText, { color: colors.secondary }]}>
                        {countdown > 0 ? `重新发送(${countdown}s)` : '重新发送'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </>
          )}
        </View>
        </FadeInView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, justifyContent: 'center', padding: spacing.xl },
  brand: { alignItems: 'center', marginBottom: spacing.xxl },
  logoWrap: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  logo: { fontSize: 36 },
  brandTag: { fontSize: 12, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', marginBottom: spacing.xs },
  title: { fontSize: 28, fontWeight: '700' },
  subtitle: { fontSize: 15, marginTop: spacing.sm },
  card: { borderRadius: radius.lg, padding: spacing.xl },
  input: { borderWidth: 1, borderRadius: 12, padding: spacing.lg, fontSize: 16, marginBottom: spacing.md },
  button: { borderRadius: 14, padding: spacing.lg, alignItems: 'center', marginTop: spacing.sm },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { fontSize: 17, fontWeight: '600', color: '#fff' },
  switchText: { textAlign: 'center', marginTop: spacing.lg, fontSize: 14 },
  error: { fontSize: 13, marginBottom: spacing.sm, textAlign: 'center' },
  forgotLink: { marginTop: spacing.md, alignItems: 'center' },
  forgotText: { fontSize: 14 },
  stepTitle: { fontSize: 16, fontWeight: '600', marginBottom: spacing.sm, textAlign: 'center' },
  stepHint: { fontSize: 13, marginBottom: spacing.md, textAlign: 'center' },
  rowLinks: { flexDirection: 'row', justifyContent: 'space-around', marginTop: spacing.md },
  emailBox: { borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md, alignItems: 'center', borderWidth: 1, borderStyle: 'dashed' },
  emailBoxText: { fontSize: 16, fontWeight: '600' },
});
