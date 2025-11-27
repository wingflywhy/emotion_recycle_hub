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
export async function GET(request: NextRequest) {
  try {
    // 从查询参数获取userId
    const userId = request.nextUrl.searchParams.get('userId');
    
    // 验证必要参数
    if (!userId) {
      return NextResponse.json(
        { error: '缺少userId参数' },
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
      console.error('读取情绪记录文件失败，返回空数据:', readError);
      return NextResponse.json({
        success: true,
        data: []
      }, { status: 200 });
    }
    
    // 根据userId筛选记录
    const userRecords = records.filter(record => record.userId === userId);
    
    // 按时间倒序排序（最新的在前）
    userRecords.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    // 返回成功响应
    return NextResponse.json({
      success: true,
      data: userRecords,
      total: userRecords.length
    }, { status: 200 });
    
  } catch (error) {
    console.error('查询情绪记录失败:', error);
    return NextResponse.json(
      { error: '查询情绪记录失败，请稍后重试' },
      { status: 500 }
    );
  }
}