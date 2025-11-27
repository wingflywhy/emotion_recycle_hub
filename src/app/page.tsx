'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

// 福利假数据
const mockBenefits = [
  { id: 1, name: "XX奶茶满30减15", matchEmotion: "职场内耗、通勤焦虑" },
  { id: 2, name: "治愈系书单免费读", matchEmotion: "失恋emo、学业压力" },
  { id: 3, name: "心理咨询15分钟体验", matchEmotion: "亲子矛盾、其他" }
];

export default function Home() {
  const router = useRouter();
  const [selectedEmotion, setSelectedEmotion] = useState('');
  const [emotionLevel, setEmotionLevel] = useState('轻度');
  const [emotionContent, setEmotionContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState('');
  
  // 情绪分类选项
  const emotionTypes = [
    '职场内耗',
    '失恋emo', 
    '学业压力',
    '通勤焦虑',
    '亲子矛盾',
    '其他'
  ];
  
  // 检查登录状态
  useEffect(() => {
    const checkLoginStatus = () => {
      const token = localStorage.getItem('authToken');
      const storedUserId = localStorage.getItem('userId');
      
      if (token && storedUserId) {
        setIsLoggedIn(true);
        setUserId(storedUserId);
      } else {
        setIsLoggedIn(false);
        setUserId('');
      }
    };
    
    // 初始检查
    checkLoginStatus();
    
    // 监听登录状态变化事件
    const handleUserLoggedIn = (event: Event) => {
      const customEvent = event as CustomEvent;
      setIsLoggedIn(true);
      setUserId(customEvent.detail.userId);
    };
    
    const handleUserLoggedOut = () => {
      setIsLoggedIn(false);
      setUserId('');
    };
    
    window.addEventListener('userLoggedIn', handleUserLoggedIn as EventListener);
    window.addEventListener('userLoggedOut', handleUserLoggedOut);
    
    return () => {
      window.removeEventListener('userLoggedIn', handleUserLoggedIn as EventListener);
      window.removeEventListener('userLoggedOut', handleUserLoggedOut);
    };
  }, []);
  
  // 处理情绪提交
  const handleSubmit = async () => {
    if (!selectedEmotion) {
      alert('请选择一个情绪分类');
      return;
    }
    
    if (!isLoggedIn) {
      // 触发登录模态框打开
      const event = new CustomEvent('openAuthModal', {});
      window.dispatchEvent(event);
      alert('请先登录后再回收情绪');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // 调用API提交情绪数据
      const response = await fetch('/api/emotion/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          emotionType: selectedEmotion,
          emotionLevel,
          content: emotionContent
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        // 跳转到证明页
        const searchParams = new URLSearchParams();
        searchParams.append('emotionType', selectedEmotion);
        searchParams.append('emotionLevel', emotionLevel);
        searchParams.append('content', emotionContent);
        searchParams.append('createdAt', new Date().toISOString());
        searchParams.append('userId', userId);
        router.push(`/certificate?${searchParams.toString()}`);
      } else {
        throw new Error('提交失败');
      }
    } catch (error) {
      console.error('提交情绪失败:', error);
      // 在开发环境下，即使API调用失败，也允许跳转到证明页（方便演示）
      if (process.env.NODE_ENV === 'development') {
        console.log('开发环境：跳过API调用，直接跳转到证明页');
        const searchParams = new URLSearchParams();
        searchParams.append('emotionType', selectedEmotion);
        searchParams.append('emotionLevel', emotionLevel);
        searchParams.append('content', emotionContent);
        searchParams.append('createdAt', new Date().toISOString());
        searchParams.append('userId', userId);
        router.push(`/certificate?${searchParams.toString()}`);
      } else {
        alert('提交失败，请重试');
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="fade-in">
      {/* 核心内容区 */}
      <section className="glass-card rounded-2xl p-6 md:p-8 mb-10 transform transition-all duration-300 animate-apple-fade-in">
        <div className="text-center mb-8">
          <h1 className="text-apple-display text-apple-gray-900 mb-3">
            把不开心丢进回收站
          </h1>
          <p className="text-apple-gray-500 text-apple-body">
            选择/输入你的负面情绪，我们帮你回收并送上治愈福利
          </p>
        </div>
        
        {/* 情绪分类选择 */}
        <div className="mb-8">
          <h3 className="text-apple-title text-apple-gray-900 mb-3">情绪分类</h3>
          <div className="overflow-x-auto pb-2">
            <div className="flex gap-3 min-w-max">
              {emotionTypes.map((emotion) => (
                <button
                  key={emotion}
                  className={`whitespace-nowrap px-4 py-2 rounded-full transition-all ${selectedEmotion === emotion ? 'bg-apple-blue-500 text-white font-medium' : 'bg-apple-gray-100 text-apple-gray-700 hover:bg-apple-gray-200'}`}
                  onClick={() => setSelectedEmotion(emotion)}
                  aria-pressed={selectedEmotion === emotion}
                >
                  {emotion}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        {/* 情绪强度选择 */}
        <div className="mb-8">
          <h3 className="text-apple-title text-apple-gray-900 mb-3">情绪强度</h3>
          <div className="grid grid-cols-3 gap-3">
            {['轻度', '中度', '重度'].map((level) => (
              <button
                key={level}
                className={`py-3 px-4 rounded-xl border-2 transition-all ${emotionLevel === level ? 'border-apple-blue-500 text-apple-blue-500 font-medium bg-apple-blue-50' : 'border-apple-gray-200 hover:border-apple-gray-300 bg-white'}`}
                onClick={() => setEmotionLevel(level)}
                aria-pressed={emotionLevel === level}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
        
        {/* 情绪输入框 */}
        <div className="mb-8">
          <h3 className="text-apple-title text-apple-gray-900 mb-3">说说你的不开心吧 <span className="text-xs text-apple-gray-400">(选填)</span></h3>
          <textarea
            className="w-full p-4 border border-apple-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-apple-blue-100 focus:border-apple-blue-500 resize-none min-h-[120px] bg-white transition-all"
            placeholder="把你的烦恼写在这里，释放一下..."
            value={emotionContent}
            onChange={(e) => setEmotionContent(e.target.value.slice(0, 200))}
            maxLength={200}
            aria-label="情绪描述"
          />
          <div className="text-right text-xs text-apple-gray-400 mt-1">
            {emotionContent.length}/200
          </div>
        </div>
        
        {/* 回收按钮 */}
        <button
          className={`glass-button-primary w-full ${!selectedEmotion ? 'opacity-50 cursor-not-allowed' : ''} flex items-center justify-center gap-2 py-3`}
          onClick={handleSubmit}
          disabled={!selectedEmotion || isSubmitting}
          aria-label="回收情绪"
        >
          {isSubmitting ? (
            <>
              <i className="fas fa-spinner fa-spin"></i>
              回收中...
            </>
          ) : (
            <>
              <i className="fas fa-recycle"></i>
              回收情绪
            </>
          )}
        </button>
      </section>
      
      {/* 福利预览模块 */}
      <section className="mb-10">
        <h2 className="text-apple-headline text-center mb-6 text-apple-gray-900 animate-apple-fade-in animate-delay-100">回收情绪即可领取</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockBenefits.map((benefit, index) => (
            <div 
              key={benefit.id} 
              className={`glass-card transition-all duration-300 hover:shadow-md transform hover:-translate-y-1 animate-apple-fade-in animate-delay-${(index + 2) * 100}`}
            >
              <h3 className="font-medium text-apple-gray-900 mb-2 text-apple-title">{benefit.name}</h3>
              <p className="text-sm text-apple-gray-500">适配：{benefit.matchEmotion}</p>
            </div>
          ))}
        </div>
      </section>
      
      {/* 底部区域 */}
      <footer className="text-center text-xs text-apple-gray-500 pt-8 border-t border-apple-gray-100">
        <p className="mb-3">情绪数据仅用于个人体验，我们承诺严格保护你的隐私</p>
        <div className="flex justify-center gap-6">
          <a href="#" className="hover:text-apple-blue-500 transition-colors">隐私政策</a>
          <a href="#" className="hover:text-apple-blue-500 transition-colors">关于我们</a>
        </div>
      </footer>
    </div>
  );
}