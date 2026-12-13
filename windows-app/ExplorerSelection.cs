using System.Diagnostics;
using System.Runtime.InteropServices;

namespace StartLook;

internal static class ExplorerSelection
{
    [DllImport("user32.dll")]
    private static extern IntPtr GetForegroundWindow();

    [DllImport("user32.dll", SetLastError = true)]
    private static extern uint GetWindowThreadProcessId(IntPtr window, out uint processId);

    public static bool IsExplorerForeground(out IntPtr foreground)
    {
        foreground = GetForegroundWindow();
        if (foreground == IntPtr.Zero) return false;
        _ = GetWindowThreadProcessId(foreground, out var processId);
        if (processId == 0) return false;
        try
        {
            using var process = Process.GetProcessById((int)processId);
            return process.ProcessName.Equals("explorer", StringComparison.OrdinalIgnoreCase);
        }
        catch (ArgumentException)
        {
            return false;
        }
    }

    public static string? GetSelectedPath(IntPtr explorerWindow)
    {
        object? shell = null;
        object? windows = null;
        object? window = null;
        object? document = null;
        object? selectedItems = null;
        object? selectedItem = null;
        try
        {
            var shellType = Type.GetTypeFromProgID("Shell.Application");
            if (shellType is null) return null;
            shell = Activator.CreateInstance(shellType);
            if (shell is null) return null;

            dynamic shellDispatch = shell;
            windows = shellDispatch.Windows();
            dynamic windowsDispatch = windows;
            var count = Convert.ToInt32(windowsDispatch.Count);
            for (var index = 0; index < count; index++)
            {
                window = windowsDispatch.Item(index);
                if (window is null) continue;
                dynamic shellWindow = window;
                if (new IntPtr(Convert.ToInt64(shellWindow.HWND)) != explorerWindow)
                {
                    ReleaseComObject(window);
                    window = null;
                    continue;
                }

                document = shellWindow.Document;
                if (document is null) return null;
                dynamic shellDocument = document;
                selectedItems = shellDocument.SelectedItems();
                if (selectedItems is null) return null;
                dynamic selection = selectedItems;
                if (Convert.ToInt32(selection.Count) < 1) return null;
                selectedItem = selection.Item(0);
                if (selectedItem is null) return null;
                dynamic item = selectedItem;
                var path = Convert.ToString(item.Path);
                return string.IsNullOrWhiteSpace(path) ? null : path;
            }
        }
        catch (COMException)
        {
            return null;
        }
        catch (System.Reflection.TargetInvocationException)
        {
            return null;
        }
        catch (Microsoft.CSharp.RuntimeBinder.RuntimeBinderException)
        {
            return null;
        }
        catch (InvalidCastException)
        {
            return null;
        }
        finally
        {
            ReleaseComObject(selectedItem);
            ReleaseComObject(selectedItems);
            ReleaseComObject(document);
            ReleaseComObject(window);
            ReleaseComObject(windows);
            ReleaseComObject(shell);
        }
        return null;
    }

    private static void ReleaseComObject(object? value)
    {
        if (value is not null && Marshal.IsComObject(value))
        {
            try { Marshal.FinalReleaseComObject(value); }
            catch (InvalidComObjectException) { }
        }
    }
}
