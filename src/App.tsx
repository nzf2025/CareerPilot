/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useEffect } from "react";
import { 
  LayoutDashboard, 
  UserCircle, 
  FileText, 
  MessageSquare, 
  RefreshCcw,
  Menu,
  X,
  ChevronRight,
  Upload,
  Sparkles,
  Search,
  CheckCircle2,
  AlertCircle,
  Download,
  HelpCircle,
  BrainCircuit
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import ReactMarkdown from "react-markdown";

import { analyzeExperience, tailorResume, prepareInterview, reviewInterview } from "./lib/gemini";
import { parseFile } from "./lib/parsers";
import { useDropzone } from "react-dropzone";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { saveAs } from "file-saver";
import { LandingPage } from "./components/LandingPage";

// Utility for merging tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

async function exportToWord(content: string, filename: string) {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: content.split("\n").map(line => {
          let fontSize = 24;
          let bold = false;
          let text = line;

          if (line.startsWith("# ")) {
            fontSize = 32;
            bold = true;
            text = line.substring(2);
          } else if (line.startsWith("## ")) {
            fontSize = 28;
            bold = true;
            text = line.substring(3);
          } else if (line.startsWith("### ")) {
            fontSize = 26;
            bold = true;
            text = line.substring(4);
          } else if (line.indexOf("**") !== -1) {
            // Very limited bold support: only if some part of line is between ** **
            bold = true;
            text = line.replace(/\*\*/g, "");
          }

          return new Paragraph({
            children: [
              new TextRun({
                text: text,
                size: fontSize,
                bold: bold,
              }),
            ],
            spacing: { before: 120, after: 120 },
          });
        }),
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, filename);
}

type Tab = "landing" | "dashboard" | "profiler" | "resume" | "interview-prep" | "interview-review";

interface UserProfile {
  strengths: string[];
  capabilities: string[];
  highlights: string[];
  suggestions: { role: string; reason: string }[];
  summary: string;
  rawExperience: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("landing");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);

  const handleNewApplication = useCallback(() => {
    if (confirm("确定要启动新的申请单吗？当前岗位的 JD 和定制简历将会被重置。")) {
      localStorage.removeItem("career_pilot_tailored_resume");
      setResetKey(prev => prev + 1);
      setActiveTab("resume");
    }
  }, []);

  // Persistence: Load
  useEffect(() => {
    const savedProfile = localStorage.getItem("career_pilot_profile");
    if (savedProfile) {
      try {
        setUserProfile(JSON.parse(savedProfile));
      } catch (e) {
        console.error("Failed to parse saved profile", e);
      }
    }
    const savedTab = localStorage.getItem("career_pilot_tab");
    if (savedTab) {
      setActiveTab(savedTab as Tab);
    }
  }, []);

  // Persistence: Save
  useEffect(() => {
    if (userProfile) {
      localStorage.setItem("career_pilot_profile", JSON.stringify(userProfile));
    }
    localStorage.setItem("career_pilot_tab", activeTab);
  }, [userProfile, activeTab]);

  const tabs = [
    { id: "landing", label: "产品介绍", icon: HelpCircle },
    { id: "dashboard", label: "工作台", icon: LayoutDashboard },
    { id: "profiler", label: "优势梳理", icon: UserCircle },
    { id: "resume", label: "简历定制", icon: FileText },
    { id: "interview-prep", label: "面试准备", icon: Sparkles },
    { id: "interview-review", label: "面试复盘", icon: RefreshCcw },
  ] as const;

  const handleFileUpload = async (files: File[]) => {
    setIsLoading(true);
    setError(null);
    try {
      let combinedText = "";
      for (const file of files) {
        const text = await parseFile(file);
        combinedText += `\n--- File: ${file.name} ---\n${text}\n`;
      }
      
      const analysis = await analyzeExperience(combinedText);
      setUserProfile({
        ...analysis,
        rawExperience: combinedText
      });
      setActiveTab("profiler");
    } catch (err) {
      setError(err instanceof Error ? err.message : "文件解析或分析失败");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      {/* Sidebar for Desktop */}
      <aside className={cn(
        "bg-slate-900 transition-all duration-300 z-30 flex flex-col h-full",
        isSidebarOpen ? "w-[200px]" : "w-[60px]"
      )}>
        <div className={cn("flex items-center gap-3", isSidebarOpen ? "p-5 mb-2" : "p-4 justify-center")}>
          <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center flex-shrink-0">
            <Sparkles className="text-white w-4 h-4" />
          </div>
          {isSidebarOpen && <span className="font-extrabold text-base text-white tracking-tight">CareerPilot</span>}
        </div>

        <nav className="flex-1 space-y-0.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-2.5 px-5 py-3 transition-all duration-200 text-[13px] font-semibold border-l-4",
                activeTab === tab.id 
                  ? "bg-white/10 text-white border-sky-500 shadow-sm" 
                  : "text-slate-400 border-transparent hover:text-slate-200 hover:bg-white/5"
              )}
            >
              <tab.icon className={cn("w-4 h-4 flex-shrink-0", activeTab === tab.id ? "text-sky-400" : "text-slate-500")} />
              {isSidebarOpen && <span>{tab.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5">
          {isSidebarOpen ? (
            <div className="p-3 border-2 border-dashed border-slate-700 rounded-lg text-center bg-slate-800/30">
              <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest mb-2">智能枢纽</p>
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <ChevronRight className={cn("w-4 h-4 mx-auto transition-transform", isSidebarOpen && "rotate-180")} />
              </button>
            </div>
          ) : (
            <button 
               onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
               className="w-10 h-10 mx-auto flex items-center justify-center bg-slate-800 rounded-lg text-slate-400 hover:text-white"
            >
               <Menu className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-auto h-full scroll-smooth flex flex-col">
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 h-[60px] flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <h2 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              {tabs.find(t => t.id === activeTab)?.label}
            </h2>
            <div className="h-4 w-[1px] bg-slate-200 mx-2" />
            <span className="text-[12px] text-slate-500 font-medium">CareerPilot Pro - 控制台</span>
          </div>
          <div className="flex items-center gap-4">
            {userProfile && (
              <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded text-[11px] font-bold">
                 LIVE ANALYTICS
              </div>
            )}
            <button 
              onClick={handleNewApplication}
              className="px-3 py-1.5 bg-blue-600 text-white rounded text-[12px] font-bold hover:bg-blue-700 transition-colors shadow-sm"
            >
               + 新建申请单
            </button>
          </div>
        </header>

        <div className="flex-1 p-5 overflow-auto">
          <div className="max-w-[1200px] mx-auto">
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center min-h-[50vh] space-y-4"
                >
                  <div className="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[11px]">Processing Engine Output...</p>
                </motion.div>
              ) : error ? (
                <motion.div 
                  key="error"
                  initial={{ opacity: 0, scale: 0.98 }} 
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-5 rounded-lg bg-red-50 border border-red-100 flex items-start gap-4"
                >
                  <AlertCircle className="text-red-500 w-5 h-5 flex-shrink-0" />
                  <div>
                    <h3 className="font-bold text-sm text-red-900">SYSTEM ERROR</h3>
                    <p className="text-[12px] text-red-700 mt-1">{error}</p>
                    <button onClick={() => setError(null)} className="mt-3 text-[11px] font-bold text-red-600 hover:underline uppercase">Reset Terminal</button>
                  </div>
                </motion.div>
              ) : (
                <TabContent 
                  tab={activeTab} 
                  profile={userProfile} 
                  onUpload={handleFileUpload}
                  onProfileUpdate={(p) => setUserProfile(p)}
                  onStart={() => setActiveTab("profiler")}
                  resetKey={resetKey}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

function TabContent({ tab, profile, onUpload, onProfileUpdate, onStart, resetKey }: { tab: Tab, profile: UserProfile | null, onUpload: (f: File[]) => void, onProfileUpdate: (p: UserProfile) => void, onStart: () => void, resetKey: number }) {
  switch (tab) {
    case "landing":
      return (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="-mx-5 -mt-5"
        >
          <LandingPage onStart={onStart} />
        </motion.div>
      );
    case "dashboard":
      return <DashboardView profile={profile} onUpload={onUpload} onNavigate={onStart} onProfileUpdate={onProfileUpdate} />;
    case "profiler":
      return <ProfilerView profile={profile} onUpload={onUpload} onProfileUpdate={onProfileUpdate} />;
    case "resume":
      return <ResumeView key={`resume-${resetKey}`} profile={profile} />;
    case "interview-prep":
      return <InterviewPrepView key={`prep-${resetKey}`} profile={profile} />;
    case "interview-review":
      return <InterviewReviewView key={`review-${resetKey}`} profile={profile} />;
    default:
      return null;
  }
}

function DashboardView({ profile, onUpload, onNavigate, onProfileUpdate }: { profile: UserProfile | null, onUpload: (f: File[]) => void, onNavigate: () => void, onProfileUpdate: (p: UserProfile) => void }) {
  const [quickExtra, setQuickExtra] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const handleQuickSupplement = async () => {
    if (!profile || !quickExtra) return;
    setIsUpdating(true);
    try {
      const combined = `${profile.rawExperience}\n\n补充经历：\n${quickExtra}`;
      const analysis = await analyzeExperience(combined);
      onProfileUpdate({
        ...analysis,
        rawExperience: combined
      });
      setQuickExtra("");
      alert("经历补充成功！画像已更新。");
    } catch (err) {
      alert("更新失败，请稍后重试");
    } finally {
      setIsUpdating(false);
    }
  };

  if (!profile) {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-10 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-blue-50 text-blue-600 rounded text-[11px] font-bold uppercase tracking-wider border border-blue-100">
              <Sparkles className="w-3 h-3" />
              Intelligence Engine V3.1
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-800 leading-[1.1] tracking-tight">
              AI 智能求职<br />
              <span className="text-blue-600">调度枢纽</span>
            </h1>
            <p className="text-slate-500 text-base leading-relaxed max-w-md font-medium">
              不仅解析经历，更发现价值。整合简历重构、面试模拟与复盘反馈的一站式职场助手。
            </p>
            <div className="flex flex-wrap gap-3">
              <button 
                onClick={() => {
                   const input = document.createElement('input');
                   input.type = 'file';
                   input.multiple = true;
                   input.onchange = (e: any) => {
                     const files = Array.from(e.target.files) as File[];
                     onUpload(files);
                   };
                   input.click();
                }}
                className="px-6 py-3 bg-blue-600 text-white rounded font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all text-[13px]"
              >
                上传开始分析
              </button>
              <button className="px-6 py-3 bg-white border border-slate-200 text-slate-800 rounded font-bold hover:bg-slate-50 transition-all text-[13px]">
                查看公开演示
              </button>
            </div>
          </div>
          <FileUploadZone onUpload={onUpload} label="拖拽简历或工作经历文件至此" />
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
           {[
             { title: "简历深度画像", desc: "提取超过50个核心职业能力维度", icon: UserCircle },
             { title: "JD 精准对齐", desc: "基于AI大模型的1:1岗位匹配优化", icon: FileText },
             { title: "由于面试复盘", desc: "全流程跟进并提供量化反馈建议", icon: RefreshCcw }
           ].map((item, i) => (
             <div key={i} className="p-5 bg-white border border-slate-200 rounded-lg">
                <div className="w-8 h-8 rounded bg-slate-50 text-slate-600 flex items-center justify-center mb-3">
                   <item.icon className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-slate-800 mb-1">{item.title}</h3>
                <p className="text-slate-500 text-[12px] leading-relaxed">{item.desc}</p>
             </div>
           ))}
        </div>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_240px] gap-5 align-start">
      {/* Col 1: Profile Summary */}
      <div className="space-y-5">
        <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-4">
           <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex justify-between items-center">
             用户概览
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
           </div>
           <div className="flex items-center gap-3">
             <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden">
                <img src="https://picsum.photos/seed/user1/100/100" referrerPolicy="no-referrer" alt="Avatar" />
             </div>
             <div>
               <p className="font-bold text-sm text-slate-800">当前活跃用户</p>
               <p className="text-[11px] text-slate-500">已上传核心简历</p>
             </div>
           </div>
           <div className="pt-2">
              <p className="text-[12px] font-bold text-slate-800 mb-2">核心优势摘要</p>
              <div className="flex flex-wrap gap-1">
                 {profile.capabilities.slice(0, 4).map((c, i) => (
                   <span key={i} className="strength-tag">{c}</span>
                 ))}
              </div>
           </div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-lg">
           <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">最近复盘反馈</div>
           <div className="text-center py-2">
              <div className="text-3xl font-extrabold text-amber-500">B+</div>
              <p className="text-[11px] text-slate-500 mt-1 uppercase tracking-tighter">平均表现得分</p>
           </div>
           <div className="space-y-3 mt-4">
              {[
                { label: "表达流畅度", score: "优秀", color: "text-emerald-500" },
                { label: "逻辑严密性", score: "良好", color: "text-amber-500" },
                { label: "岗位匹配度", score: "极佳", color: "text-blue-500" }
              ].map((stat, i) => (
                <div key={i} className="flex justify-between items-center text-[12px]">
                   <span className="text-slate-600 font-medium">{stat.label}</span>
                   <span className={cn("font-bold", stat.color)}>{stat.score}</span>
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* Col 2: Main Recommendation/Quick Actions */}
      <div className="space-y-5">
        <div className="p-5 bg-white border border-slate-200 rounded-lg">
           <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">主推岗位建议</div>
           <div className="space-y-4">
              {profile.suggestions.slice(0, 2).map((s, i) => (
                <div key={i} className="p-4 bg-slate-50 border border-slate-100 rounded flex flex-col gap-2">
                   <div className="flex justify-between items-start">
                      <h4 className="font-bold text-sm text-blue-600">{s.role}</h4>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded uppercase">AI Recommended</span>
                   </div>
                   <p className="text-[12px] text-slate-500 leading-relaxed">{s.reason}</p>
                   <button 
                    onClick={() => onNavigate()}
                    className="text-[11px] font-bold text-slate-400 hover:text-blue-600 transition-colors mt-1 w-fit"
                   >
                    点击生成此岗位的匹配简历 →
                   </button>
                </div>
              ))}
           </div>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-lg">
           <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 italic">快速补全经历</div>
           <textarea 
            value={quickExtra}
            onChange={(e) => setQuickExtra(e.target.value)}
            placeholder="在此直接粘贴想要额外补充的工作内容、项目细节..."
            className="w-full h-24 p-3 rounded bg-slate-50 border border-slate-100 focus:ring-1 focus:ring-blue-500 outline-none text-[12px] font-medium transition-all"
           />
           <button 
            onClick={handleQuickSupplement}
            disabled={isUpdating || !quickExtra}
            className="w-full mt-2 py-2 bg-slate-900 text-white rounded text-[11px] font-bold uppercase tracking-widest hover:bg-black disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
           >
            {isUpdating ? "更新中..." : "追加到当前简历"}
            <Sparkles className="w-3.5 h-3.5" />
           </button>
        </div>

         <div className="p-5 bg-white border border-slate-200 rounded-lg">
           <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">快速操作</div>
           <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={onNavigate}
                className="p-3 bg-white border border-slate-200 rounded hover:bg-slate-50 text-[12px] font-bold text-slate-700 text-left transition-colors"
              >
                 <Sparkles className="w-3.5 h-3.5 text-blue-500 mb-2" />
                 补充经历 / 更新画像
              </button>
              <button className="p-3 bg-white border border-slate-200 rounded hover:bg-slate-50 text-[12px] font-bold text-slate-700 text-left transition-colors">
                 <Search className="w-3.5 h-3.5 text-sky-500 mb-2" />
                 搜索岗位
              </button>
           </div>
        </div>
      </div>

      {/* Col 3: Files & Stats */}
      <div className="space-y-5">
        <div className="p-4 bg-white border border-slate-200 rounded-lg flex flex-col gap-3">
           <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">文件库</div>
           <div className="space-y-2">
              {[
                { name: "简历_主版本_2024.pdf", size: "240kb" },
                { name: "面试转写文本_A公司.txt", size: "12kb" },
                { name: "核心项目作品集.docx", size: "3.2mb" }
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded border-b border-slate-50 last:border-0 transition-colors group">
                   <FileText className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-500" />
                   <div className="flex-1 truncate">
                      <p className="text-[12px] text-slate-700 truncate">{f.name}</p>
                      <p className="text-[10px] text-slate-400 uppercase">{f.size}</p>
                   </div>
                </div>
              ))}
           </div>
           <div 
            onClick={() => {
              const input = document.createElement('input');
              input.type = 'file';
              input.multiple = true;
              input.onchange = (e: any) => {
                const files = Array.from(e.target.files) as File[];
                onUpload(files);
              };
              input.click();
            }}
            className="p-3 border border-dashed border-slate-200 rounded bg-slate-50/50 text-center text-[11px] text-slate-500 font-bold cursor-pointer hover:bg-white transition-colors"
           >
              + 上传新文件
           </div>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-700 rounded-lg">
           <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 text-center">系统版本</div>
           <p className="text-white text-[12px] font-bold text-center italic">CareerPilot Pro V2.4</p>
           <p className="text-[10px] text-slate-600 text-center mt-1">Runtime: AI-Studio @Asia</p>
        </div>
      </div>
    </div>
  );
}

function FileUploadZone({ onUpload, label }: { onUpload: (f: File[]) => void, label: string }) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onUpload,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
      'text/plain': ['.txt']
    }
  });

  return (
    <div 
      {...getRootProps()} 
      className={cn(
        "relative group z-10",
        "border-2 border-dashed rounded-lg p-5 flex flex-col items-center justify-center cursor-pointer transition-all duration-300",
        isDragActive ? "border-sky-500 bg-sky-50/10 scale-[1.01]" : "border-slate-300 bg-white hover:border-sky-400 hover:shadow-lg"
      )}
    >
      <div className="p-4 flex flex-col items-center justify-center text-center">
        <input {...getInputProps()} />
        <div className="w-12 h-12 rounded bg-blue-600 text-white flex items-center justify-center mb-4 shadow-lg shadow-blue-100 group-hover:rotate-12 transition-transform">
          <Upload className="w-6 h-6" />
        </div>
        <p className="font-bold text-sm text-slate-800 tracking-tight">{label}</p>
        <p className="text-slate-400 text-[11px] font-bold uppercase tracking-tighter mt-2">支持 PDF, DOCX, TXT 格式</p>
      </div>
    </div>
  );
}


function ProfilerView({ profile, onUpload, onProfileUpdate }: { profile: UserProfile | null, onUpload: (f: File[]) => void, onProfileUpdate: (p: UserProfile) => void }) {
  const [extraInfo, setExtraInfo] = useState("");
  const [isRefining, setIsRefining] = useState(false);
  const [activeProbingIdx, setActiveProbingIdx] = useState<number | null>(null);

  const probingQuestions = [
    { id: 1, question: "您过往经历中【最有成就感】的一件事是什么？请描述背景及您的核心贡献。", icon: Sparkles },
    { id: 2, question: "您在工作中遇到过最大的【困难或挫败感】是什么？您当时是如何应对并最终解决或总结的？", icon: AlertCircle },
    { id: 3, question: "相比于其他同行，您认为自己最核心的【差异化优势】（杀手锏）是什么？", icon: BrainCircuit }
  ];

  if (!profile) {
    return <FileUploadZone onUpload={onUpload} label="请先上传简历或经历描述，以便分析优势" />;
  }

  const handleRefine = async () => {
    if (!extraInfo) return;
    setIsRefining(true);
    try {
      const combined = `${profile.rawExperience}\n\n深度补全信息：\n${extraInfo}`;
      const analysis = await analyzeExperience(combined);
      onProfileUpdate({
        ...analysis,
        rawExperience: combined
      });
      setExtraInfo("");
      setActiveProbingIdx(null);
    } finally {
      setIsRefining(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="space-y-6 pb-12"
    >
      <div className="p-6 rounded-lg bg-slate-900 text-white shadow-xl shadow-slate-200 border border-slate-700">
        <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
           <UserCircle className="w-3.5 h-3.5" />
           职业画像提取引擎
        </div>
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-xl font-extrabold leading-tight">{profile.summary}</h2>
          <button 
            onClick={() => {
              const input = document.createElement('input');
              input.type = 'file';
              input.multiple = true;
              input.onchange = (e: any) => {
                const files = Array.from(e.target.files) as File[];
                onUpload(files);
              };
              input.click();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded text-[10px] font-bold transition-all uppercase border border-white/10 shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            重新上传简历
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/5">
           {profile.capabilities.map((c, i) => (
             <span key={i} className="px-2.5 py-1 bg-white/5 border border-white/10 text-[11px] font-bold rounded uppercase tracking-tighter hover:bg-white/10 transition-colors">
               {c}
             </span>
           ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        <div className="space-y-5">
          <div className="p-5 bg-white border border-slate-200 rounded-lg">
             <SectionHeader title="关键能力矩阵" icon={Sparkles} color="blue" />
             <div className="mt-4 flex flex-wrap gap-1">
               {profile.strengths.map((s, i) => (
                 <span key={i} className="strength-tag">{s}</span>
               ))}
             </div>
          </div>

          <div className="p-5 bg-white border border-slate-200 rounded-lg">
             <SectionHeader title="实战亮点萃取" icon={CheckCircle2} color="green" />
             <div className="mt-4 space-y-3">
               {profile.highlights.map((h, i) => (
                 <div key={i} className="text-[12px] text-slate-600 leading-relaxed pl-4 border-l-2 border-emerald-400 font-medium">
                   {h}
                 </div>
               ))}
             </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="p-5 bg-white border border-slate-200 rounded-lg space-y-4">
             <SectionHeader title="深度优势补完" icon={HelpCircle} color="amber" />
             <p className="text-[11px] text-slate-500 leading-relaxed uppercase font-bold tracking-tight">AI 建议补充以下维度以提升准确度：</p>
             
             <div className="space-y-2">
                {probingQuestions.map((q, idx) => (
                  <button 
                    key={q.id}
                    onClick={() => setActiveProbingIdx(idx)}
                    className={cn(
                      "w-full text-left p-3 rounded-lg border transition-all text-[12px] flex items-start gap-3 shadow-sm",
                      activeProbingIdx === idx ? "border-amber-500 bg-amber-50 shadow-amber-100" : "border-slate-100 bg-slate-50 hover:border-slate-200"
                    )}
                  >
                    <q.icon className={cn("w-4 h-4 mt-0.5", activeProbingIdx === idx ? "text-amber-600" : "text-slate-400")} />
                    <span className={cn("font-medium", activeProbingIdx === idx ? "text-amber-800" : "text-slate-600")}>{q.question}</span>
                  </button>
                ))}
             </div>

             <div className="pt-2">
                <textarea 
                  value={extraInfo}
                  onChange={(e) => setExtraInfo(e.target.value)}
                  placeholder={activeProbingIdx !== null ? "请在此回答上方选中的问题..." : "或在此直接粘贴其他过往项目经验、作品集链接等..."}
                  className="w-full h-32 p-3 rounded bg-slate-50 border border-slate-100 focus:ring-1 focus:ring-sky-500 outline-none text-[12px] font-medium transition-all"
                />
                <button 
                  onClick={() => handleRefine()}
                  disabled={isRefining || !extraInfo}
                  className="w-full mt-3 py-2.5 bg-slate-900 text-white rounded font-bold text-[11px] uppercase tracking-widest hover:bg-black transition-colors disabled:opacity-30 flex items-center justify-center gap-2 shadow-lg shadow-slate-200"
                >
                  {isRefining ? "正在重构画像..." : "喂给 AI 进行二次演算"}
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
             </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function SectionHeader({ title, icon: Icon, color }: { title: string, icon: any, color: "blue" | "orange" | "green" | "purple" | "amber" }) {
  const colorMap = {
    blue: "text-blue-500",
    orange: "text-orange-500",
    green: "text-emerald-500",
    purple: "text-purple-500",
    amber: "text-amber-500"
  };

  return (
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded bg-slate-50 text-slate-800 flex items-center justify-center border border-slate-100">
        <Icon className={cn("w-4 h-4", colorMap[color])} />
      </div>
      <h3 className="font-bold text-xs text-slate-400 uppercase tracking-widest">{title}</h3>
    </div>
  );
}

function ResumeView({ profile }: { profile: UserProfile | null }) {
  const [jd, setJd] = useState("");
  const [optimizedResume, setOptimizedResume] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Persistence: Load Resume
  useEffect(() => {
    const saved = localStorage.getItem("career_pilot_tailored_resume");
    if (saved) setOptimizedResume(saved);
  }, []);

  const handleTailor = async () => {
    if (!profile) return;
    if (!jd) {
      setError("请输入目标岗位信息");
      return;
    }
    setLoading(true);
    setError(null);
    setOptimizedResume(""); // Clear previous state to start streaming
    try {
      const res = await tailorResume(profile.rawExperience, jd, (chunk) => {
        setOptimizedResume(chunk);
      });
      if (res) {
        localStorage.setItem("career_pilot_tailored_resume", res);
      } else if (!optimizedResume) {
        throw new Error("EMPTY_RESPONSE");
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message === "EMPTY_RESPONSE" 
        ? "AI 未能生成有效的简历优化建议，请检查 JD 描述是否过短。" 
        : "演算任务超时或解析异常，请重新尝试。");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadWord = () => {
    if (optimizedResume) {
      exportToWord(optimizedResume, "Tailored_Resume.docx");
    }
  };

  if (!profile) return <p className="text-center text-slate-400 py-12 font-bold text-sm uppercase tracking-widest">请首先执行职业画像演算</p>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">
      <div className="p-5 bg-white border border-slate-200 rounded-lg space-y-4 sticky top-5">
        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">目标岗位 JD 信息源</label>
        <textarea 
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          placeholder="在此粘贴目标岗位的描述、任职要求..."
          className="w-full h-[450px] p-4 rounded bg-slate-50 border border-slate-100 focus:ring-1 focus:ring-sky-500 outline-none text-[13px] leading-relaxed font-medium"
        />
        <button 
          onClick={handleTailor}
          disabled={loading || !jd}
          className="w-full py-3 bg-slate-900 text-white rounded font-bold flex items-center justify-center gap-2 hover:bg-black disabled:opacity-50 transition-all text-sm uppercase tracking-wider shadow-lg shadow-slate-200"
        >
          {loading ? "演算中..." : "启动简历重构引擎"}
          <Sparkles className="w-3.5 h-3.5" />
        </button>
      </div>
      
      <div className="space-y-4 flex flex-col h-full">
        <div className="flex justify-between items-center px-1">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">定制版简历预览</label>
          {optimizedResume && (
            <button 
              onClick={handleDownloadWord}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 text-sky-600 rounded text-[10px] font-bold hover:bg-sky-100 transition-colors uppercase border border-sky-100 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              导出 Word 文档
            </button>
          )}
        </div>
        <div className="w-full flex-1 min-h-[650px] h-[calc(100vh-220px)] p-8 rounded-lg bg-white border border-slate-200 overflow-auto markdown-body shadow-sm scrollbar-thin">
          {optimizedResume || loading ? (
             <>
               {loading && !optimizedResume ? (
                 <div className="flex flex-col items-center justify-center h-full gap-4">
                   <div className="w-12 h-12 border-4 border-slate-100 border-t-blue-500 rounded-full animate-spin" />
                   <p className="text-[13px] font-bold text-slate-500 uppercase tracking-widest animate-pulse">正在重构您的专家级简历...</p>
                   <p className="text-[11px] text-slate-400">正在应用 STAR 原则与 JD 关键词对齐算法</p>
                 </div>
               ) : (
                 <ReactMarkdown>{optimizedResume || ""}</ReactMarkdown>
               )}
             </>
          ) : (
             <div className="flex flex-col items-center justify-center h-full text-slate-300">
               <div className="p-4 rounded-full bg-slate-50 mb-4">
                 <FileText className="w-12 h-12 opacity-20" />
               </div>
               <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-slate-400">Waiting for Engine Output...</p>
               <p className="text-[11px] text-slate-300 mt-2">解析结果将以流式实时呈现</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InterviewPrepView({ profile }: { profile: UserProfile | null }) {
  const [jd, setJd] = useState("");
  const [prepResult, setPrepResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePrep = async () => {
    if (!profile) return;
    if (!jd) {
      setError("请输入岗位要求");
      return;
    }
    setLoading(true);
    setError(null);
    setPrepResult(""); // Start streaming
    try {
      const res = await prepareInterview(profile.rawExperience, jd, (chunk) => {
        setPrepResult(chunk);
      });
      // Check res which is the final accumulated text from prepareInterview
      if (!res) {
        throw new Error("EMPTY_RESPONSE");
      }
    } catch (err: any) {
      console.error("Prep Error:", err);
      setError(err?.message === "EMPTY_RESPONSE" 
        ? "AI 分机未能捕获有效信号，请尝试微调 JD 描述或换一个岗位重试。" 
        : "模拟舱连接异常，请检查网络或精简岗位要求后再启动。");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadWord = () => {
    if (prepResult) {
      exportToWord(prepResult, "Interview_Preparation.docx");
    }
  };

  if (!profile) return <div className="p-12 text-center text-slate-400 font-bold text-sm uppercase tracking-widest border border-dashed border-slate-200 rounded-lg">请先在“优势梳理”中提取您的职业画像</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
      <div className="p-5 bg-white border border-slate-200 rounded-lg space-y-4 sticky top-5 shadow-sm">
        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
           <Search className="w-3.5 h-3.5 text-sky-500" />
           面试实验室配置
        </div>
        <textarea 
          value={jd}
          onChange={(e) => {
            setJd(e.target.value);
            if (error) setError(null);
          }}
          placeholder="岗位描述或特殊备考要求..."
          className="w-full h-48 p-3 rounded bg-slate-50 border border-slate-100 focus:ring-1 focus:ring-sky-500 outline-none text-[12px] font-medium transition-all"
        />
        {error && <p className="text-[10px] text-red-500 font-bold px-1">{error}</p>}
        <button 
          onClick={handlePrep}
          disabled={loading || !jd}
          className="w-full py-3 bg-sky-600 text-white rounded font-bold hover:bg-sky-700 transition-colors disabled:opacity-50 text-[12px] uppercase tracking-widest shadow-lg shadow-sky-100"
        >
          {loading ? "预测引擎运行中..." : "生成预测锦囊"}
        </button>
      </div>

      <div className="min-h-[600px] h-[calc(100vh-220px)] flex flex-col space-y-4">
        <div className="flex justify-between items-center px-1">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">面试锦囊预览</label>
          {prepResult && (
            <button 
              onClick={handleDownloadWord}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 text-sky-600 rounded text-[10px] font-bold hover:bg-sky-100 transition-colors uppercase border border-sky-100 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              导出 PDF/Word
            </button>
          )}
        </div>
        
        {prepResult || loading ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex-1 p-8 bg-white border border-slate-200 rounded-lg markdown-body shadow-sm overflow-auto scrollbar-thin">
             {loading && !prepResult ? (
                <div className="flex flex-col items-center justify-center h-80 gap-4">
                  <div className="w-12 h-12 border-4 border-sky-100 border-t-sky-500 rounded-full animate-spin" />
                  <p className="text-[13px] font-bold text-slate-500 uppercase tracking-widest animate-pulse">正在演算深度模拟面试题...</p>
                  <p className="text-[11px] text-slate-400">Gemini 正在针对 JD 进行基因级匹配与提问预测</p>
                </div>
             ) : (
                <ReactMarkdown>{prepResult || ""}</ReactMarkdown>
             )}
          </motion.div>
        ) : (
          <div className="flex-1 border-2 border-dashed border-slate-200 rounded-lg flex flex-col items-center justify-center text-slate-300 gap-3 grayscale opacity-30 bg-white/50">
             <div className="p-4 rounded-full bg-slate-50">
               <Sparkles className="w-10 h-10" />
             </div>
             <p className="font-bold text-[11px] uppercase tracking-[0.3em]">Simulation Idle</p>
             <p className="text-[10px]">配置 JD 后启动 AI 模拟预测</p>
          </div>
        )}
      </div>
    </div>
  );
}

function InterviewReviewView({ profile }: { profile: UserProfile | null }) {
  const [record, setRecord] = useState("");
  const [reviewResult, setReviewResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleReview = async () => {
    if (!record) return;
    setLoading(true);
    setError(null);
    setReviewResult("");
    try {
      const res = await reviewInterview(record, (chunk) => {
        setReviewResult(chunk);
      });
    } catch (err: any) {
      console.error(err);
      setError("AI 复盘导师掉线，请检查内容字数后重试。");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadWord = () => {
    if (reviewResult) {
      exportToWord(reviewResult, "Interview_Review_Report.docx");
    }
  };

  if (!profile) return <div className="p-12 text-center text-slate-400 font-bold text-sm uppercase tracking-widest border border-dashed border-slate-200 rounded-lg">请先完成职业画像演算</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">
      <div className="p-5 bg-white border border-slate-200 rounded-lg space-y-4 sticky top-5 shadow-sm">
        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
           <RefreshCcw className="w-3.5 h-3.5 text-emerald-500" />
           面试深度复盘引擎
        </div>
        <textarea 
          value={record}
          onChange={(e) => {
            setRecord(e.target.value);
            if (error) setError(null);
          }}
          placeholder="在此粘贴面试沟通记录或回忆内容..."
          className="w-full h-[320px] p-3 rounded bg-slate-50 border border-slate-100 focus:ring-1 focus:ring-emerald-500 outline-none text-[12px] font-medium leading-relaxed transition-all"
        />
        {error && <p className="text-[10px] text-red-500 font-bold px-1">{error}</p>}
        <button 
          onClick={handleReview}
          disabled={loading || !record}
          className="w-full py-3 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50 text-[12px] uppercase tracking-widest shadow-lg shadow-emerald-100"
        >
          {loading ? "分析中..." : "启动深度演算"}
        </button>
      </div>

      <div className="min-h-[600px] h-[calc(100vh-220px)] flex flex-col space-y-4">
        <div className="flex justify-between items-center px-1">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest">复盘报告预览</label>
          {reviewResult && (
            <button 
              onClick={handleDownloadWord}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded text-[10px] font-bold hover:bg-emerald-100 transition-colors uppercase border border-emerald-100 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              导出报告
            </button>
          )}
        </div>
        
        {reviewResult ? (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 p-8 bg-slate-900 text-slate-200 rounded-lg markdown-body shadow-xl prose-invert text-[13px] overflow-auto scrollbar-thin">
             <ReactMarkdown>{reviewResult}</ReactMarkdown>
          </motion.div>
        ) : (
          <div className="flex-1 border-2 border-dashed border-slate-200 rounded-lg flex flex-col items-center justify-center text-slate-300 gap-3 grayscale opacity-20 bg-white/50">
             <div className="p-4 rounded-full bg-slate-50">
               <RefreshCcw className="w-10 h-10" />
             </div>
             <p className="font-bold text-[11px] uppercase tracking-[0.3em]">Review Engine Idle</p>
             <p className="text-[10px]">上传面试记录以开始复盘</p>
          </div>
        )}
      </div>
    </div>
  );
}
