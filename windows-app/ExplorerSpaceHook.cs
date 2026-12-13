using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Windows.Threading;

namespace StartLook;

internal sealed class ExplorerSpaceHook : IDisposable
{
    private const int WhKeyboardLl = 13;
    private const int WmKeyDown = 0x0100;
    private const int WmKeyUp = 0x0101;
    private const int WmSysKeyDown = 0x0104;
    private const int WmSysKeyUp = 0x0105;
    private const int VkSpace = 0x20;

    private readonly Dispatcher _dispatcher;
    private readonly Action<string> _openPreview;
    private readonly LowLevelKeyboardProc _callback;
    private readonly IntPtr _hook;
    private bool _swallowSpaceUp;
    private bool _disposed;

    public ExplorerSpaceHook(Dispatcher dispatcher, Action<string> openPreview)
    {
        _dispatcher = dispatcher;
        _openPreview = openPreview;
        _callback = HookCallback;
        using var process = Process.GetCurrentProcess();
        using var module = process.MainModule;
        _hook = SetWindowsHookEx(WhKeyboardLl, _callback, GetModuleHandle(module?.ModuleName), 0);
        if (_hook == IntPtr.Zero)
            throw new InvalidOperationException($"Could not install the Explorer keyboard hook (Win32 error {Marshal.GetLastWin32Error()}).");
    }

    private IntPtr HookCallback(int code, IntPtr message, IntPtr data)
    {
        if (code >= 0)
        {
            var key = Marshal.PtrToStructure<KbdLlHookStruct>(data);
            var messageId = message.ToInt32();
            if (key.VirtualKey == VkSpace && (messageId is WmKeyDown or WmSysKeyDown))
            {
                if (_swallowSpaceUp) return new IntPtr(1);
                if (ExplorerSelection.IsExplorerForeground(out var foreground))
                {
                    var selectedPath = ExplorerSelection.GetSelectedPath(foreground);
                    if (!string.IsNullOrWhiteSpace(selectedPath))
                    {
                        _swallowSpaceUp = true;
                        _ = _dispatcher.BeginInvoke(() => _openPreview(selectedPath), DispatcherPriority.Normal);
                        return new IntPtr(1);
                    }
                }
            }
            else if (key.VirtualKey == VkSpace && (messageId is WmKeyUp or WmSysKeyUp) && _swallowSpaceUp)
            {
                _swallowSpaceUp = false;
                return new IntPtr(1);
            }
        }
        return CallNextHookEx(_hook, code, message, data);
    }

    public void Dispose()
    {
        if (_disposed) return;
        _disposed = true;
        _ = UnhookWindowsHookEx(_hook);
        GC.KeepAlive(_callback);
    }

    private delegate IntPtr LowLevelKeyboardProc(int code, IntPtr message, IntPtr data);

    [StructLayout(LayoutKind.Sequential)]
    private struct KbdLlHookStruct
    {
        public uint VirtualKey;
        public uint ScanCode;
        public uint Flags;
        public uint Time;
        public UIntPtr ExtraInfo;
    }

    [DllImport("user32.dll", SetLastError = true)]
    private static extern IntPtr SetWindowsHookEx(int hookId, LowLevelKeyboardProc callback, IntPtr module, uint threadId);

    [DllImport("user32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool UnhookWindowsHookEx(IntPtr hook);

    [DllImport("user32.dll")]
    private static extern IntPtr CallNextHookEx(IntPtr hook, int code, IntPtr message, IntPtr data);

    [DllImport("kernel32.dll", CharSet = CharSet.Auto, SetLastError = true)]
    private static extern IntPtr GetModuleHandle(string? moduleName);
}
