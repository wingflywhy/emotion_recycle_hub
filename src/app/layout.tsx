'use client';

import type { Metadata } from "next";
import Link from "next/link";
import { useState, useEffect } from "react";
import "./globals.css";
import AuthModal from './components/AuthModal';

// 注意：metadata 应该在服务器组件中导出
// 为了兼容性，我们暂时将其保留在这里，但在实际生产环境中应该分开

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  
  // 检查登录状态
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userId = localStorage.getItem('userId');
    const userEmail = localStorage.getItem('userEmail');
    
    if (token && userId) {
      setIsLoggedIn(true);
      setUserInfo({
        id: userId,
        email: userEmail,
        avatar: null
      });
    }
  }, []);

  // 打开登录模态框
  const handleOpenAuthModal = () => {
    setShowAuthModal(true);
    setIsMenuOpen(false);
  };
  
  // 关闭登录模态框
  const handleCloseAuthModal = () => {
    setShowAuthModal(false);
  };

  // 登录成功处理
  const handleLoginSuccess = (userId: string, email: string) => {
    setIsLoggedIn(true);
    setUserInfo({
      id: userId,
      email: email,
      avatar: null
    });
    // 登录成功后将用户信息通过事件传递给其他组件
    window.dispatchEvent(new CustomEvent('userLoggedIn', {
      detail: { userId, email }
    }));
  };

  // 退出登录
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('mockUsers');
    setIsLoggedIn(false);
    setUserInfo(null);
    setShowUserMenu(false);
    setIsMenuOpen(false);
    
    // 退出登录后通过事件通知其他组件
    window.dispatchEvent(new CustomEvent('userLoggedOut'));
  };

  // 切换用户下拉菜单
  const toggleUserMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowUserMenu(!showUserMenu);
  };
  
  // 点击其他区域关闭下拉菜单
  useEffect(() => {
    const handleClickOutside = () => {
      setShowUserMenu(false);
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  return (
    <html lang="zh-CN">
      <body className="bg-light min-h-screen flex flex-col">
        {/* 顶部导航栏 */}
        <header className="fixed top-0 left-0 right-0 bg-white shadow-sm z-50">
          <div className="container mx-auto px-4 py-3 flex justify-between items-center">
            <Link href="/" className="flex items-center gap-2">
              <i className="fas fa-recycle text-primary text-2xl"></i>
              <span className="font-bold text-xl text-dark">情绪垃圾分类站</span>
            </Link>
            
            {/* 桌面端导航 */}
            <div className="hidden md:flex items-center gap-4">
              {!isLoggedIn ? (
                <button 
                  className="tag-btn"
                  onClick={handleOpenAuthModal}
                >
                  <i className="fas fa-sign-in-alt mr-1"></i>登录/注册
                </button>
              ) : (
                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <button 
                    className="flex items-center gap-2 p-1 rounded-full hover:bg-light"
                    onClick={toggleUserMenu}
                  >
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center">
                      {userInfo?.email?.[0] || 'U'}
                    </div>
                    <span className="hidden lg:inline text-dark">{userInfo?.email?.split('@')[0] || '用户'}</span>
                    <i className={`fas fa-chevron-down text-xs text-gray-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`}></i>
                  </button>
                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-md py-2 z-10 animate-scale-in">
                      <Link href="#" className="block px-4 py-2 text-sm text-dark hover:bg-light">
                        <i className="fas fa-user-circle mr-2"></i>个人中心
                      </Link>
                      <button 
                        className="block w-full text-left px-4 py-2 text-sm text-secondary hover:bg-light"
                        onClick={handleLogout}
                      >
                        <i className="fas fa-sign-out-alt mr-2"></i>退出登录
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* 移动端汉堡菜单 */}
            <button 
              className="md:hidden text-dark" 
              onClick={() => {
                setIsMenuOpen(!isMenuOpen);
                setShowUserMenu(false);
              }}
            >
              <i className="fas fa-bars text-xl"></i>
            </button>
          </div>
          
          {/* 移动端菜单 */}
          {isMenuOpen && (
            <div className="md:hidden bg-white shadow-md py-2 animate-slide-down">
              {!isLoggedIn ? (
                <button 
                  className="block w-full text-left px-4 py-2 text-sm text-dark hover:bg-light"
                  onClick={handleOpenAuthModal}
                >
                  <i className="fas fa-sign-in-alt mr-2"></i>登录/注册
                </button>
              ) : (
                <>
                  <div className="flex items-center gap-3 px-4 py-2 mb-2">
                    <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center">
                      {userInfo?.email?.[0] || 'U'}
                    </div>
                    <div>
                      <p className="text-dark font-medium">{userInfo?.email?.split('@')[0] || '用户'}</p>
                      <p className="text-gray-500 text-xs">{userInfo?.email}</p>
                    </div>
                  </div>
                  <Link href="#" className="block w-full text-left px-4 py-2 text-sm text-dark hover:bg-light">
                    <i className="fas fa-user-circle mr-2"></i>个人中心
                  </Link>
                  <button 
                    className="block w-full text-left px-4 py-2 text-sm text-secondary hover:bg-light"
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                  >
                    <i className="fas fa-sign-out-alt mr-2"></i>退出登录
                  </button>
                </>
              )}
            </div>
          )}
        </header>

        {/* 主内容区 */}
        <main className="flex-1 container mx-auto px-4 pt-24 pb-12 max-w-6xl">
          {children}
        </main>

        {/* 页脚 */}
        <footer className="bg-white border-t py-6">
          <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
            <p>情绪数据仅用于个人体验，我们承诺严格保护你的隐私</p>
            <div className="flex justify-center gap-4 mt-2">
              <a href="#" className="hover:text-primary transition-colors">隐私政策</a>
              <a href="#" className="hover:text-primary transition-colors">关于我们</a>
            </div>
          </div>
        </footer>

        {/* 登录模态框 */}
        <AuthModal 
          isOpen={showAuthModal} 
          onClose={handleCloseAuthModal}
          onLoginSuccess={handleLoginSuccess}
        />
      </body>
    </html>
  );
}
