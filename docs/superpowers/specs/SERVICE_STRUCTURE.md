# 交互服务组件结构 (Service Structure)

本文档定义了 Next.js 英语学习服务的组件层级与命名规范，方便后续的沟通与维护。

## 1. 组件结构图 (Component Map)

```mermaid
graph TD
    A["Root Layout (全局外壳)"] --> B["Home Page (页面容器)"]
    B --> C["TypingSession (核心控制器)"]
    
    subgraph "TypingSession 内部结构"
        C --> D["StatsBar (状态统计条)"]
        C --> E["PracticeCard (练习主卡片)"]
        C --> F["HiddenInput (隐藏输入逻辑)"]
        
        D --> D1["Speed (打字速度)"]
        D --> D2["ProgressBar (进度条)"]
        D --> D3["Accuracy (准确率)"]
        
        E --> G["ContextSection (场景区域)"]
        E --> H["PracticeGroup (练习组合区)"]
        
        H --> I["TranslationSection (翻译/提示层)"]
        H --> K["AnalysisPanel (错误分析面板)"]
        H --> J["TypingArea (打字显示区)"]
        
        J --> J1["Characters (字符流)"]
        J --> J2["Cursor (动态光标)"]
    end
```

## 2. 命名规范与职责 (Naming & Responsibilities)

| 组件名称 | 英文名 | 职责描述 |
| :--- | :--- | :--- |
| **核心控制器** | **TypingSession** | 整个服务的“大脑”，处理状态切换、输入逻辑、计时统计。 |
| **状态统计条** | **StatsBar** | 顶部栏，实时展示 WPM (速度)、Progress (进度) 和 Accuracy (准确率)。 |
| **练习主卡片** | **PracticeCard** | 视觉核心，承载所有练习内容的白色大卡片。 |
| **场景区域** | **ContextSection** | 卡片最上方，显示当前词块的来源或环境（如“纠错”）。 |
| **练习组合区** | **PracticeGroup** | 核心练习单元，将“翻译提示”与“打字输入”紧密耦合。 |
| **翻译提示层** | **TranslationSection** | 以 "You can say:" 引导的中文具体含义显示。 |
| **错误分析面板**| **AnalysisPanel** | 淡橙色提示框，仅在有语法点评或分析时出现。 |
| **打字显示区** | **TypingArea** | 英文文本显示的舞台，响应隐藏输入框的字符映射。 |
| **隐藏输入框** | **HiddenInput** | 不可见的 HTML Input，确保移动端和桌面端的输入兼容性。 |

## 3. 沟通建议 (Communication Tip)

以后调整 UI 时，可以采用以下话术：
- *"调整 **AnalysisPanel** 的背景颜色。"*
- *"减小 **PracticeGroup** 内部的垂直间距。"*
- *"给 **StatsBar** 增加阴影效果。"*
