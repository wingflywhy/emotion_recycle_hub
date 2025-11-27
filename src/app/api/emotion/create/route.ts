import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

// 情绪记录接口定义
interface EmotionRecord {
  id: number;
  userId: string;
  emotionType: string;
  emotionLevel: string;
  content: string;
  createdAt: string;
}

// API路由处理函数
export async function POST(request: NextRequest) {
  try {
    // 解析请求体
    const body = await request.json();
    const { userId, emotionType, emotionLevel, content } = body;
    
    // 验证必要字段
    if (!userId || !emotionType || !emotionLevel) {
      return NextResponse.json(
        { error: '缺少必要的情绪数据' },
        { status: 400 }
      );
    }
    
    // 获取文件路径
    // 注意：在实际部署环境中，需要使用绝对路径并确保权限正确
    const dataFilePath = path.join(process.cwd(), 'data', 'emotion_records.json');
    
    // 读取现有数据
    // TODO: 切换到MySQL/PostgreSQL时，这里应改为数据库查询
    let records: EmotionRecord[] = [];
    try {
      const existingData = await fs.readFile(dataFilePath, 'utf8');
      records = JSON.parse(existingData);
    } catch (readError) {
      // 如果文件不存在或读取失败，初始化为空数组
      console.error('读取情绪记录文件失败，初始化为空数组:', readError);
      records = [];
    }
    
    // 创建新记录
    const newRecord: EmotionRecord = {
      id: records.length > 0 ? Math.max(...records.map(r => r.id)) + 1 : 1,
      userId,
      emotionType,
      emotionLevel,
      content: content || '',
      createdAt: new Date().toISOString()
    };
    
    // 添加到记录列表
    records.push(newRecord);
    
    // 写入文件
    // TODO: 切换到MySQL/PostgreSQL时，这里应改为数据库插入
    await fs.writeFile(dataFilePath, JSON.stringify(records, null, 2), 'utf8');
    
    // 返回成功响应
    return NextResponse.json({
      success: true,
      data: newRecord
    }, { status: 200 });
    
  } catch (error) {
    console.error('创建情绪记录失败:', error);
    return NextResponse.json(
      { error: '创建情绪记录失败，请稍后重试' },
      { status: 500 }
    );
  }
}