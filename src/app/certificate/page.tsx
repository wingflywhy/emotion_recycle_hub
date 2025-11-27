'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

// 情绪治愈文案
const mockEmotionTexts = {
  "职场内耗": "回收成功！你的内耗已转化为奶茶优惠券，喝杯甜的，老板的PUA算个屁～",
  "失恋emo": "回收成功！前任已被标记为垃圾情绪源，甜品和快乐更配哦～",
  "学业压力": "回收成功！错题会清零，分数会上涨，先歇会儿再继续～",
  "通勤焦虑": "回收成功！堵车的时间可以听首歌，焦虑不如发呆～",
  "亲子矛盾": "回收成功！家人的爱藏在细节里，试着好好聊聊～",
  "其他": "回收成功！不开心已经被打包带走，今天只留好心情～"
};

export default function Certificate() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [certificateNo, setCertificateNo] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [posterUrl, setPosterUrl] = useState('');
  const [showError, setShowError] = useState(false);
  
  // 获取路由参数
  const emotionType = searchParams.get('emotionType') || '其他';
  const emotionLevel = searchParams.get('emotionLevel') || '轻度';
  const content = searchParams.get('content') || '';
  const createdAt = searchParams.get('createdAt') || new Date().toISOString();
  
  // 生成唯一回收编号
  useEffect(() => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    setCertificateNo(`EMO${timestamp}${random}`);
  }, []);
  
  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  // 生成海报
  const generatePoster = async () => {
    setIsGenerating(true);
    setShowError(false);
    
    try {
      // 模拟生图过程
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 在实际应用中，这里会调用真实的生图API
      // 现在我们使用canvas创建一个简单的海报模拟
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 800;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // 绘制背景
        ctx.fillStyle = '#F3F4F6';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 绘制标题
        ctx.fillStyle = '#6366F1';
        ctx.font = 'bold 32px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('情绪回收证明', canvas.width / 2, 80);
        
        // 绘制边框
        ctx.strokeStyle = '#6366F1';
        ctx.lineWidth = 2;
        ctx.strokeRect(50, 120, canvas.width - 100, canvas.height - 300);
        
        // 绘制回收编号
        ctx.fillStyle = '#1F2937';
        ctx.font = '16px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('回收编号:', 80, 160);
        ctx.font = 'bold 16px Arial';
        ctx.fillText(certificateNo, 180, 160);
        
        // 绘制情绪信息
        ctx.font = '16px Arial';
        ctx.fillText('情绪类型:', 80, 200);
        ctx.font = 'bold 16px Arial';
        ctx.fillText(emotionType, 180, 200);
        
        ctx.font = '16px Arial';
        ctx.fillText('情绪强度:', 80, 240);
        ctx.font = 'bold 16px Arial';
        ctx.fillText(emotionLevel, 180, 240);
        
        ctx.font = '16px Arial';
        ctx.fillText('回收时间:', 80, 280);
        ctx.font = 'bold 16px Arial';
        ctx.fillText(formatDate(createdAt), 180, 280);
        
        // 绘制治愈文案
        ctx.fillStyle = '#6366F1';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        const text = mockEmotionTexts[emotionType as keyof typeof mockEmotionTexts] || mockEmotionTexts['其他'];
        
        // 简单的文字换行处理
        const lines = [];
        const words = text.split(' ');
        let currentLine = words[0];
        
        for (let i = 1; i < words.length; i++) {
          const testLine = currentLine + ' ' + words[i];
          const metrics = ctx.measureText(testLine);
          if (metrics.width > canvas.width - 150) {
            lines.push(currentLine);
            currentLine = words[i];
          } else {
            currentLine = testLine;
          }
        }
        lines.push(currentLine);
        
        let y = 350;
        lines.forEach(line => {
          ctx.fillText(line, canvas.width / 2, y);
          y += 30;
        });
        
        // 绘制底部信息
        ctx.fillStyle = '#1F2937';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('情绪垃圾分类站', canvas.width / 2, canvas.height - 100);
        ctx.fillText('让不开心成为过去', canvas.width / 2, canvas.height - 70);
        
        // 生成图片URL
        const dataUrl = canvas.toDataURL('image/png');
        setPosterUrl(dataUrl);
      }
    } catch (error) {
      console.error('海报生成失败:', error);
      setShowError(true);
    } finally {
      setIsGenerating(false);
    }
  };
  
  // 保存图片
  const saveImage = () => {
    if (posterUrl) {
      const link = document.createElement('a');
      link.href = posterUrl;
      link.download = `情绪回收证明_${certificateNo}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };
  
  // 分享到社交平台
  const shareToSocial = () => {
    alert('分享功能待开发');
  };
  
  return (
    <div className="animate-apple-fade-in">
      <section className="glass-card rounded-2xl p-6 md:p-8 mb-10">
        <h1 className="text-apple-headline text-center text-apple-gray-900 mb-8">情绪回收证明</h1>
        
        {/* 证明基础信息区 */}
        <div className="mb-8 animate-apple-fade-in animate-delay-100">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-apple-gray-50 p-4 rounded-xl transition-all hover:shadow-sm">
              <h3 className="text-sm text-apple-gray-500 mb-1">回收编号</h3>
              <p className="text-xl font-mono font-bold text-apple-blue-500">{certificateNo}</p>
            </div>
            <div className="bg-apple-gray-50 p-4 rounded-xl transition-all hover:shadow-sm">
              <h3 className="text-sm text-apple-gray-500 mb-1">回收时间</h3>
              <p className="text-lg font-medium text-apple-gray-900">{formatDate(createdAt)}</p>
            </div>
            <div className="bg-apple-gray-50 p-4 rounded-xl transition-all hover:shadow-sm">
              <h3 className="text-sm text-apple-gray-500 mb-1">情绪强度</h3>
              <p className="text-lg font-medium text-apple-gray-900">{emotionLevel}</p>
            </div>
          </div>
          
          <div className="mb-6 bg-apple-gray-50 p-4 rounded-xl">
            <h3 className="text-sm text-apple-gray-500 mb-1">情绪类型</h3>
            <p className="text-lg font-medium text-apple-gray-900">{emotionType}</p>
          </div>
          
          {content && (
            <div className="mb-6 bg-apple-gray-50 p-4 rounded-xl">
              <h3 className="text-sm text-apple-gray-500 mb-1">情绪描述</h3>
              <p className="text-lg text-apple-gray-900">{content}</p>
            </div>
          )}
          
          <div className="mb-6 bg-apple-blue-50 border border-apple-blue-100 p-4 rounded-xl">
            <h3 className="text-sm text-apple-gray-500 mb-1">治愈文案</h3>
            <p className="text-xl font-medium text-apple-blue-500">
              {mockEmotionTexts[emotionType as keyof typeof mockEmotionTexts] || mockEmotionTexts['其他']}
            </p>
          </div>
        </div>
        
        {/* 生图功能模块 */}
        <div className="mb-8 animate-apple-fade-in animate-delay-200">
          {!posterUrl ? (
            <button
              className="glass-button-primary w-full flex items-center justify-center gap-2 py-3"
              onClick={generatePoster}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  正在生成海报...
                </>
              ) : (
                <>
                  <i className="fas fa-image"></i>
                  生成分享海报
                </>
              )}
            </button>
          ) : (
            <>
              <div className="mb-6 flex justify-center p-4 bg-apple-gray-50 rounded-xl">
                <img 
                  src={posterUrl} 
                  alt="情绪回收证明海报" 
                  className="max-w-full max-h-[500px] border border-apple-gray-200 rounded-xl shadow-sm transition-all hover:shadow-md"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  className="glass-button-primary flex-1 flex items-center justify-center gap-2 py-3"
                  onClick={saveImage}
                  aria-label="保存图片"
                >
                  <i className="fas fa-download"></i>
                  保存图片
                </button>
                <button 
                  className="glass-button-secondary flex-1 flex items-center justify-center gap-2 py-3"
                  onClick={shareToSocial}
                  aria-label="分享到社交平台"
                >
                  <i className="fas fa-share-alt"></i>
                  分享到社交平台
                </button>
              </div>
            </>
          )}
        </div>
        
        {/* 错误提示 */}
        {showError && (
          <div className="bg-apple-red-50 text-apple-red-500 p-4 rounded-xl mb-6 text-center animate-apple-pulse">
            <p className="flex items-center justify-center gap-2">
              <i className="fas fa-exclamation-circle"></i>
              海报生成失败，请重试～
            </p>
            <button 
              className="mt-2 text-apple-red-500 hover:underline focus:outline-none focus:ring-2 focus:ring-apple-red-100 px-3 py-1 rounded"
              onClick={() => {
                setShowError(false);
                generatePoster();
              }}
              aria-label="重新生成海报"
            >
              重新生成
            </button>
          </div>
        )}
        
        <button 
          className="w-full glass-button py-3 flex items-center justify-center gap-2"
          onClick={() => router.push('/')}
          aria-label="返回首页"
        >
          <i className="fas fa-arrow-left"></i>
          返回首页
        </button>
      </section>
    </div>
  );
}