'use client';

import { useState, useEffect } from 'react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (userId: string, email: string) => void;
}

// 生成随机token
const generateToken = (): string => {
  return Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);
};

// 生成随机userId
const generateUserId = (): string => {
  return `mock_user_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
};

// 邮箱格式验证
const validateEmail = (email: string): boolean => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [showSuccess, setShowSuccess] = useState(false);
  
  // 当模态框关闭时重置状态
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);
  
  // 重置表单
  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setErrors({});
    setShowSuccess(false);
  };
  
  // 切换登录/注册模式
  const toggleMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    resetForm();
  };
  
  // 表单验证
  const validateForm = (): boolean => {
    const newErrors: {[key: string]: string} = {};
    
    // 邮箱验证
    if (!email.trim()) {
      newErrors.email = '请输入邮箱';
    } else if (!validateEmail(email)) {
      newErrors.email = '请输入有效的邮箱地址';
    }
    
    // 密码验证
    if (!password) {
      newErrors.password = '请输入密码';
    } else if (mode === 'register' && password.length < 6) {
      newErrors.password = '密码长度至少为6位';
    }
    
    // 注册模式下确认密码验证
    if (mode === 'register' && password !== confirmPassword) {
      newErrors.confirmPassword = '两次输入的密码不一致';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // 处理登录
  const handleLogin = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      // 模拟API调用延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // MVP模式：从localStorage获取用户信息（如果存在）
      const storedUsers = localStorage.getItem('mockUsers');
      const users = storedUsers ? JSON.parse(storedUsers) : [];
      
      // 简化验证：仅验证非空
      // TODO: 切换到MySQL/PostgreSQL时，这里应改为真实的数据库验证
      const user = users.find((u: any) => u.email === email);
      
      // 即使没有找到用户，也模拟登录成功（MVP简化）
      const token = generateToken();
      const userId = user ? user.userId : generateUserId();
      
      // 保存登录状态
      localStorage.setItem('authToken', token);
      localStorage.setItem('userId', userId);
      localStorage.setItem('userEmail', email);
      
      setShowSuccess(true);
      
      // 通知父组件登录成功
      onLoginSuccess(userId, email);
      
      // 2秒后关闭模态框
      setTimeout(() => {
        onClose();
      }, 2000);
      
    } catch (error) {
      console.error('登录失败:', error);
      setErrors({ general: '登录失败，请稍后重试' });
    } finally {
      setLoading(false);
    }
  };
  
  // 处理注册
  const handleRegister = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      // 模拟API调用延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 生成用户数据
      const userId = generateUserId();
      const token = generateToken();
      
      // 保存用户信息到localStorage
      // TODO: 切换到MySQL/PostgreSQL时，这里应改为数据库插入
      const storedUsers = localStorage.getItem('mockUsers');
      const users = storedUsers ? JSON.parse(storedUsers) : [];
      
      // 检查用户是否已存在
      const userExists = users.some((u: any) => u.email === email);
      if (!userExists) {
        users.push({ userId, email, password }); // 注意：实际应用中密码应加密存储
        localStorage.setItem('mockUsers', JSON.stringify(users));
      }
      
      // 保存登录状态
      localStorage.setItem('authToken', token);
      localStorage.setItem('userId', userId);
      localStorage.setItem('userEmail', email);
      
      setShowSuccess(true);
      
      // 通知父组件登录成功
      onLoginSuccess(userId, email);
      
      // 2秒后关闭模态框
      setTimeout(() => {
        onClose();
      }, 2000);
      
    } catch (error) {
      console.error('注册失败:', error);
      setErrors({ general: '注册失败，请稍后重试' });
    } finally {
      setLoading(false);
    }
  };
  
  // 处理表单提交
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      handleLogin();
    } else {
      handleRegister();
    }
  };
  
  // 处理背景点击关闭
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };
  
  // 阻止模态框内点击事件冒泡
  const handleModalClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };
  
  if (!isOpen) return null;
  
  return (
    <div 
      className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 animate-apple-fade-in"
      onClick={handleOverlayClick}
    >
      <div 
        className="glass-card rounded-2xl p-6 w-full max-w-md mx-4 transform transition-all duration-300 animate-apple-scale-in"
        onClick={handleModalClick}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-apple-headline text-apple-gray-900">
            {mode === 'login' ? '登录' : '注册'}
          </h2>
          <button 
            className="text-apple-gray-500 hover:text-apple-gray-900 transition-colors p-2 rounded-full hover:bg-apple-gray-100"
            onClick={onClose}
            aria-label="关闭"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        {showSuccess ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-apple-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-check text-2xl text-apple-green-500"></i>
            </div>
            <h3 className="text-apple-title text-apple-gray-900 mb-2">
              {mode === 'login' ? '登录成功！' : '注册成功！'}
            </h3>
            <p className="text-apple-gray-500">即将为您跳转...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* 通用错误提示 */}
            {errors.general && (
              <div className="bg-apple-red-50 text-apple-red-500 p-3 rounded-lg mb-4">
                {errors.general}
              </div>
            )}
            
            {/* 邮箱输入 */}
            <div className="mb-4">
              <label htmlFor="email" className="block text-sm font-medium text-apple-gray-700 mb-1">
                邮箱
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:outline-none transition-all ${errors.email ? 'border-apple-red-500 focus:ring-apple-red-100 bg-apple-red-50' : 'border-apple-gray-300 focus:ring-apple-blue-100 focus:border-apple-blue-500 bg-white'}`}
                placeholder="请输入邮箱"
                autoComplete="email"
              />
              {errors.email && (
                <p className="text-apple-red-500 text-xs mt-1">{errors.email}</p>
              )}
            </div>
            
            {/* 密码输入 */}
            <div className="mb-4">
              <label htmlFor="password" className="block text-sm font-medium text-apple-gray-700 mb-1">
                密码
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:outline-none transition-all ${errors.password ? 'border-apple-red-500 focus:ring-apple-red-100 bg-apple-red-50' : 'border-apple-gray-300 focus:ring-apple-blue-100 focus:border-apple-blue-500 bg-white'}`}
                placeholder="请输入密码"
                autoComplete="current-password"
              />
              {errors.password && (
                <p className="text-apple-red-500 text-xs mt-1">{errors.password}</p>
              )}
            </div>
            
            {/* 确认密码输入（注册模式） */}
            {mode === 'register' && (
              <div className="mb-6">
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-apple-gray-700 mb-1">
                  确认密码
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:outline-none transition-all ${errors.confirmPassword ? 'border-apple-red-500 focus:ring-apple-red-100 bg-apple-red-50' : 'border-apple-gray-300 focus:ring-apple-blue-100 focus:border-apple-blue-500 bg-white'}`}
                  placeholder="请再次输入密码"
                  autoComplete="new-password"
                />
                {errors.confirmPassword && (
                  <p className="text-apple-red-500 text-xs mt-1">{errors.confirmPassword}</p>
                )}
              </div>
            )}
            
            {/* 提交按钮 */}
            <button
              type="submit"
              className="glass-button-primary w-full flex items-center justify-center gap-2 mb-4 py-3"
              disabled={loading}
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  {mode === 'login' ? '登录中...' : '注册中...'}
                </>
              ) : (
                mode === 'login' ? '登录' : '注册'
              )}
            </button>
            
            {/* 切换模式链接 */}
            <div className="text-center">
              <span className="text-apple-gray-500 text-sm">
                {mode === 'login' ? '还没有账号？' : '已有账号？'}
                <button
                  type="button"
                  onClick={toggleMode}
                  className="text-apple-blue-500 font-medium ml-1 hover:underline transition-all"
                >
                  {mode === 'login' ? '立即注册' : '立即登录'}
                </button>
              </span>
            </div>
            
            {/* 模拟登录提示 */}
            <div className="mt-6 text-center text-xs text-apple-gray-500 bg-apple-gray-50 p-3 rounded-lg">
              <p>MVP模式提示：</p>
              <p>1. 登录仅验证邮箱格式，无需真实账号</p>
              <p>2. 注册自动生成用户信息存储在本地</p>
              <p>3. 所有数据仅保存在浏览器中</p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}