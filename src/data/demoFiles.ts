export type DemoKind = "image" | "pdf" | "video" | "archive" | "code" | "psd" | "folder" | "audio";

export interface ArchiveNode {
  name: string;
  kind: "folder" | "file";
  size?: string;
  packed?: string;
  ext?: string;
  children?: ArchiveNode[];
}

export interface DemoFile {
  id: string;
  name: string;
  ext: string;
  type: DemoKind;
  size: string;
  modified: string;
  meta: string[];
  description: string;
  custom?: boolean;
  note?: string;
  image?: string;
  thumb?: string;
  language?: string;
  pages?: number;
  duration?: string;
  video?: string;
  poster?: string;
  code?: string;
  archive?: ArchiveNode[];
  folder?: {
    files: number;
    folders: number;
    total: string;
    breakdown: { label: string; value: number; color: string }[];
    recent: { name: string; meta: string; type: string }[];
  };
}

const ocean =
  "https://images.pexels.com/photos/12762343/pexels-photo-12762343.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1100&w=1700";
const tower =
  "https://images.pexels.com/photos/17753331/pexels-photo-17753331.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=900";
const facade =
  "https://images.pexels.com/photos/1029612/pexels-photo-1029612.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=1500";
const cliff =
  "https://images.pexels.com/photos/37190347/pexels-photo-37190347.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=1500";
const videoSrc = "https://videos.pexels.com/video-files/31669231/13492247_2560_1440_60fps.mp4";
const videoPoster =
  "https://images.pexels.com/videos/31669231/aerial-view-cinematic-drone-drone-shot-31669231.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=800&w=1400";

const codeSample = `using System;
using System.Windows;
using System.Windows.Input;
using System.Runtime.InteropServices;
using Alg.FastLock.Preview;

namespace Alg.FastLock;

/// <summary>
/// Global spacebar hook + floating preview host.
/// </summary>
public partial class MainWindow : Window
{
    private const int WH_KEYBOARD_LL = 13;
    private const int VK_SPACE = 0x20;
    private const int VK_ESCAPE = 0x1B;

    private readonly LowLevelKeyboardProc _proc;
    private IntPtr _hookId = IntPtr.Zero;
    private PreviewEngine _engine;

    public MainWindow()
    {
        InitializeComponent();
        _proc = HookCallback;
        _engine = new PreviewEngine();
        Loaded += (_, _) => _hookId = SetHook(_proc);
    }

    private IntPtr HookCallback(int nCode, IntPtr wParam, IntPtr lParam)
    {
        if (nCode >= 0 && wParam == (IntPtr)WM_KEYDOWN)
        {
            int key = Marshal.ReadInt32(lParam);
            var selected = ExplorerBridge.GetSelectedFile();

            if (key == VK_SPACE && selected is not null)
            {
                Dispatcher.Invoke(() => _engine.Toggle(selected));
                return (IntPtr)1; // consume the key
            }

            if (key == VK_ESCAPE)
                Dispatcher.Invoke(_engine.Close);
        }

        return CallNextHookEx(_hookId, nCode, wParam, lParam);
    }
}`;

export const demoFiles: DemoFile[] = [
  {
    id: "coast",
    name: "لقطة-الساحل.png",
    ext: "PNG",
    type: "image",
    size: "8.4 MB",
    modified: "اليوم، 10:42 ص",
    meta: ["6000 × 4000", "sRGB", "24-bit"],
    description: "لقطة جوية عالية الدقة لساحل صخري — حملة الصيف 2026",
    image: ocean,
    thumb: ocean,
  },
  {
    id: "poster",
    name: "ملصق-الحملة.pdf",
    ext: "PDF",
    type: "pdf",
    size: "3.1 MB",
    modified: "اليوم، 09:18 ص",
    meta: ["24 صفحة", "A3", "CMYK"],
    description: "دليل الهوية البصرية وحملة الإطلاق — نسخة قابلة للمشاركة",
    pages: 24,
  },
  {
    id: "sunset",
    name: "غروب-الجبال.mp4",
    ext: "MP4",
    type: "video",
    size: "42.6 MB",
    modified: "أمس، 07:26 م",
    meta: ["4K · 60fps", "00:31", "H.264"],
    description: "مقطع درون سينمائي لبحيرة جبلية عند الغروب",
    duration: "00:31",
    video: videoSrc,
    poster: videoPoster,
    thumb: videoPoster,
  },
  {
    id: "brand",
    name: "الهوية.zip",
    ext: "ZIP",
    type: "archive",
    size: "18.2 MB",
    modified: "أمس، 03:11 م",
    meta: ["48 ملفًا", "نسبة ضغط 64%"],
    description: "حزمة تسليم الهوية: شعارات، خطوط، دلائل وأصول جاهزة للطباعة",
    archive: [
      {
        name: "الشعارات",
        kind: "folder",
        size: "9.4 MB",
        packed: "3.1 MB",
        children: [
          { name: "logo-primary.svg", kind: "file", size: "84 KB", packed: "21 KB", ext: "SVG" },
          { name: "logo-primary.png", kind: "file", size: "2.8 MB", packed: "1.9 MB", ext: "PNG" },
          { name: "logo-mark.ico", kind: "file", size: "126 KB", packed: "98 KB", ext: "ICO" },
          { name: "logo-monochrome.ai", kind: "file", size: "6.5 MB", packed: "1.1 MB", ext: "AI" },
        ],
      },
      {
        name: "الخطوط",
        kind: "folder",
        size: "4.2 MB",
        packed: "4.0 MB",
        children: [
          { name: "Cairo-Bold.ttf", kind: "file", size: "420 KB", packed: "402 KB", ext: "TTF" },
          { name: "Cairo-Regular.ttf", kind: "file", size: "388 KB", packed: "371 KB", ext: "TTF" },
        ],
      },
      {
        name: "دليل-الهوية.pdf",
        kind: "file",
        size: "2.6 MB",
        packed: "2.2 MB",
        ext: "PDF",
      },
      {
        name: "الألوان.json",
        kind: "file",
        size: "2 KB",
        packed: "1 KB",
        ext: "JSON",
      },
    ],
  },
  {
    id: "code",
    name: "MainWindow.xaml.cs",
    ext: "CS",
    type: "code",
    size: "12 KB",
    modified: "اليوم، 08:05 ص",
    meta: ["C#", "UTF-8", "214 سطرًا"],
    description: "نواة الالتقاط العالمي لزر المسافة وربط المعاينة بمستكشف الملفات",
    language: "C#",
    code: codeSample,
  },
  {
    id: "logo",
    name: "تصميم-الشعار.psd",
    ext: "PSD",
    type: "psd",
    size: "96.4 MB",
    modified: "أمس، 11:52 ص",
    meta: ["4096 × 4096", "12 طبقة", "Adobe RGB"],
    description: "ملف المصدر الرئيسي للشعار مع الطبقات والتأثيرات غير المدمجة",
    image: cliff,
    thumb: facade,
  },
  {
    id: "tower",
    name: "برج-المدينة.png",
    ext: "PNG",
    type: "image",
    size: "5.2 MB",
    modified: "الاثنين، 04:30 م",
    meta: ["3840 × 5120", "sRGB", "24-bit"],
    description: "صورة معمارية رأسية لمشروع برج المدينة",
    image: tower,
    thumb: tower,
  },
  {
    id: "podcast",
    name: "مقدمة-البودكاست.mp3",
    ext: "MP3",
    type: "audio",
    size: "6.8 MB",
    modified: "اليوم، 09:55 ص",
    meta: ["02:34", "320 kbps", "44.1 kHz"],
    description: "مقدمة صوتية للحملة — نسخة نهائية جاهزة للنشر",
    duration: "02:34",
    image: tower,
    thumb: tower,
  },
  {
    id: "assets",
    name: "الأصول-المرئية",
    ext: "مجلد",
    type: "folder",
    size: "1.84 GB",
    modified: "اليوم، 11:02 ص",
    meta: ["342 ملفًا", "24 مجلدًا"],
    description: "مكتبة الأصول الكاملة للحملة — صور، فيديو وملفات تصميم",
    image: cliff,
    thumb: cliff,
    folder: {
      files: 342,
      folders: 24,
      total: "1.84 GB",
      breakdown: [
        { label: "صور", value: 58, color: "#38bdf8" },
        { label: "فيديو", value: 26, color: "#a78bfa" },
        { label: "تصاميم", value: 11, color: "#60a5fa" },
        { label: "أخرى", value: 5, color: "#fbbf24" },
      ],
      recent: [
        { name: "لقطات-الدرون", meta: "148 ملفًا · 682 MB", type: "folder" },
        { name: "تصاميم-السوشيال", meta: "86 ملفًا · 412 MB", type: "folder" },
        { name: "مونتاج-الإطلاق.mp4", meta: "284 MB · أمس", type: "video" },
        { name: "ألوان-الهوية.ase", meta: "1.2 MB · أمس", type: "psd" },
      ],
    },
  },
];

export const demoShortcuts = [
  { keys: ["Space"], label: "فتح / إغلاق المعاينة" },
  { keys: ["Esc"], label: "إغلاق فوري" },
  { keys: ["←", "→", "↑", "↓"], label: "التنقل بين الملفات" },
  { keys: ["Enter"], label: "فتح بالبرنامج الافتراضي" },
];
