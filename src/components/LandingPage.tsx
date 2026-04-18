import { motion } from "motion/react";
import { Sparkles, FileText, Search, RefreshCcw, BrainCircuit, ChevronRight, ArrowRight, CheckCircle2 } from "lucide-react";

interface LandingPageProps {
  onStart: () => void;
}

export function LandingPage({ onStart }: LandingPageProps) {
  const steps = [
    {
      icon: <BrainCircuit className="w-6 h-6 text-indigo-500" />,
      title: "优势梳理",
      desc: "利用 Gemini 3.1 Pro 深度挖掘你的职业基因，构建动态能力画像。",
      color: "from-indigo-50/50 to-indigo-100/50"
    },
    {
      icon: <FileText className="w-6 h-6 text-blue-500" />,
      title: "简历定制",
      desc: "针对不同 JD 进行基因级重构，自动对齐关键词，输出专业格式。",
      color: "from-blue-50/50 to-blue-100/50"
    },
    {
      icon: <Search className="w-6 h-6 text-sky-500" />,
      title: "预测锦囊",
      desc: "提前洞悉面试必考题，提供 STAR 原则标准答案，告别职场焦虑。",
      color: "from-sky-50/50 to-sky-100/50"
    },
    {
      icon: <RefreshCcw className="w-6 h-6 text-emerald-500" />,
      title: "复盘导师",
      desc: "复盘每一场实战面试，通过 AI 教练视角精准识别表达盲区。",
      color: "from-emerald-50/50 to-emerald-100/50"
    }
  ];

  return (
    <div className="bg-white text-slate-900 font-sans overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col justify-center items-center px-6 overflow-hidden pt-20 pb-12 bg-slate-50/50">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 45, 0],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -top-[10%] -right-[5%] w-[500px] h-[500px] bg-sky-200/20 blur-[100px] rounded-full" 
          />
          <motion.div 
            animate={{ 
              scale: [1.2, 1, 1.2],
              rotate: [0, -45, 0],
            }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute top-[40%] -left-[10%] w-[600px] h-[600px] bg-indigo-200/20 blur-[100px] rounded-full" 
          />
        </div>

        <div className="max-w-6xl mx-auto w-full z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-900 text-white rounded-full text-[10px] font-bold uppercase tracking-widest mb-6">
              <Sparkles className="w-3 h-3 text-sky-400" />
              Powered by Gemini 3.1 Pro
            </div>
            <h1 className="text-6xl md:text-8xl font-black tracking-tight leading-[0.9] mb-8 text-slate-900">
              重塑您的<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">职业竞争力</span>
            </h1>
            <p className="text-xl text-slate-500 font-medium leading-relaxed mb-10 max-w-lg">
              不仅仅是写简历，CareerPilot Pro 是您的全方位 AI 求职战机。从优势挖掘到面试博弈，全流程助你拿下高薪 Offer。
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={onStart}
                className="px-10 py-5 bg-slate-900 text-white rounded-xl font-bold text-lg hover:bg-black transition-all shadow-2xl shadow-slate-300 flex items-center justify-center gap-2 group"
              >
                启动引擎
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <div className="flex items-center gap-3 px-6 py-5 bg-white border border-slate-200 rounded-xl">
                <div className="flex -space-x-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center overflow-hidden">
                      <img src={`https://picsum.photos/seed/user${i}/40/40`} referrerPolicy="no-referrer" alt="User" />
                    </div>
                  ))}
                </div>
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  已经助力 <span className="text-slate-900">1.2k+</span> 职场精英
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative z-10 bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden p-2 transform rotate-2 hover:rotate-0 transition-transform duration-500">
              <img 
                src="https://picsum.photos/seed/workplace/800/600" 
                alt="Product Preview" 
                className="w-full h-auto rounded-2xl"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-6 left-6 bg-white/90 backdrop-blur p-4 rounded-2xl border border-slate-100 shadow-xl max-w-[200px]">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">实时演算中</span>
                </div>
                <div className="space-y-2">
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      animate={{ x: ["-100%", "100%"] }} 
                      transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                      className="h-full w-1/3 bg-blue-500" 
                    />
                  </div>
                  <div className="h-2 w-[70%] bg-slate-100 rounded-full" />
                </div>
              </div>
            </div>
            
            {/* Decorative elements */}
            <div className="absolute -bottom-8 -right-8 w-64 h-64 bg-slate-900 rounded-3xl -z-10 transform -rotate-3" />
            <div className="absolute top-1/2 -right-12 w-24 h-24 bg-sky-400/20 rounded-full blur-2xl" />
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 border-y border-slate-100 bg-white">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          {[
            { label: "AI 推理深度", value: "Gemini 3.1" },
            { label: "平均简历提效", value: "85%" },
            { label: "面试通过率提升", value: "3.2x" },
            { label: "解析准确率", value: "99.8%" }
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="text-4xl font-black text-slate-900 mb-2">{stat.value}</div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6">求职，原本就不该是博弈</h2>
            <p className="text-slate-500 font-medium text-lg max-w-2xl mx-auto italic">
              "我们利用最先进的推理模型，将求职过程中的所有模糊地带转化为数据驱动的优势。"
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={cn(
                  "p-8 rounded-[2rem] bg-gradient-to-br border border-slate-100 group hover:shadow-2xl transition-all duration-500",
                  step.color
                )}
              >
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg mb-6 group-hover:scale-110 transition-transform">
                  {step.icon}
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-4">{step.title}</h3>
                <p className="text-sm text-slate-500 font-medium leading-relaxed">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-32 bg-slate-900 text-white relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div>
              <div className="text-sky-400 font-bold uppercase tracking-[0.3em] text-[11px] mb-6">Workflow / 工作流</div>
              <h2 className="text-4xl md:text-5xl font-black mb-10 leading-tight">全流程 AI 闭环<br />不仅是润色，更是进化</h2>
              
              <div className="space-y-8">
                {[
                  { title: "简历基因组解析", desc: "不再只是文本扫描，我们深挖每一段经历背后的能力权重。" },
                  { title: "JD 精准打击", desc: "自动识别岗位必考点，将简历经历按照对方的“语言”重新组织。" },
                  { title: "全真模拟实验室", desc: "复刻真实的面试压力与追问，教你如何像精英一样思考。" }
                ].map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-6 h-6 rounded-full border border-sky-400/30 flex items-center justify-center text-[10px] font-bold text-sky-400 shrink-0 mt-1">
                      0{i+1}
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-2">{item.title}</h4>
                      <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative hidden lg:block">
              <div className="aspect-square border border-white/10 rounded-full flex items-center justify-center p-12">
                <div className="aspect-square w-full border border-white/10 rounded-full flex items-center justify-center p-12 relative animate-spin-slow">
                   <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.5)]">
                     <BrainCircuit className="w-6 h-6 text-white" />
                   </div>
                   <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.5)]">
                     <RefreshCcw className="w-6 h-6 text-white" />
                   </div>
                   <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-sky-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(14,165,233,0.5)]">
                     <FileText className="w-6 h-6 text-white" />
                   </div>
                   <div className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.5)]">
                     <Search className="w-6 h-6 text-white" />
                   </div>
                   
                   <div className="w-24 h-24 bg-white/10 rounded-full backdrop-blur flex items-center justify-center animate-pulse">
                      <Sparkles className="w-8 h-8 text-white" />
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Background mesh */}
        <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6">
        <div className="max-w-4xl mx-auto rounded-[3rem] bg-gradient-to-br from-blue-600 to-indigo-700 p-12 md:p-20 text-center relative overflow-hidden shadow-3xl">
          <div className="relative z-10">
            <h2 className="text-4xl md:text-6xl font-black text-white mb-8">准备好拿 Offer 了吗？</h2>
            <p className="text-blue-100 text-lg md:text-xl font-medium mb-12 max-w-xl mx-auto">
              现在就开始您的职业升维之旅，让 Gemini 3.1 Pro 成为您的首席职业官。
            </p>
            <button 
              onClick={onStart}
              className="px-12 py-6 bg-white text-blue-600 rounded-2xl font-black text-xl hover:bg-blue-50 transition-all shadow-xl shadow-blue-900/20 uppercase tracking-widest"
            >
              立刻启动控制台
            </button>
          </div>
          
          {/* Decorative circles */}
          <div className="absolute -top-20 -left-20 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl" />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-slate-100 bg-white text-center">
        <div className="flex items-center justify-center gap-2 mb-8">
           <div className="w-8 h-8 bg-slate-900 rounded flex items-center justify-center">
              <Sparkles className="text-white w-5 h-5" />
           </div>
           <span className="font-extrabold text-xl text-slate-900 tracking-tight">CareerPilot</span>
        </div>
        <p className="text-slate-400 text-sm font-medium">© 2026 CareerPilot AI Studio. Built with passion for your career success.</p>
      </footer>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
