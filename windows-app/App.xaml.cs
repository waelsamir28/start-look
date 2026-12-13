using System.Drawing;
using System.IO;
using System.Windows;
using Forms = System.Windows.Forms;
using WpfApplication = System.Windows.Application;

namespace StartLook;

public partial class App : WpfApplication
{
    private Forms.NotifyIcon? _trayIcon;
    private MainWindow? _mainWindow;
    private PreviewWindow? _previewWindow;
    private ExplorerSpaceHook? _spaceHook;
    private bool _exiting;

    protected override void OnStartup(StartupEventArgs e)
    {
        base.OnStartup(e);
        _mainWindow = WpfApplication.Current.MainWindow as StartLook.MainWindow;
        var menu = new Forms.ContextMenuStrip();
        _trayIcon = new Forms.NotifyIcon
        {
            Text = "START LOOK",
            Icon = Icon.ExtractAssociatedIcon(Environment.ProcessPath!) ?? SystemIcons.Application,
            Visible = true,
            ContextMenuStrip = menu
        };
        menu.Items.Add("Open START LOOK", null, (_, _) => ShowMainWindow());
        menu.Items.Add("Check for updates", null, (_, _) =>
        {
            ShowMainWindow();
            _mainWindow?.CheckForUpdatesFromTray();
        });
        menu.Items.Add(new Forms.ToolStripSeparator());
        menu.Items.Add("Exit", null, (_, _) => ExitApplication());
        _trayIcon.DoubleClick += (_, _) => ShowMainWindow();
        _spaceHook = new ExplorerSpaceHook(Dispatcher, ShowPreviewFile);

        if (e.Args.Contains("--tray", StringComparer.OrdinalIgnoreCase))
        {
            _mainWindow?.Hide();
        }
    }

    public void ShowMainWindow()
    {
        if (_mainWindow is null) return;
        _mainWindow.Show();
        if (_mainWindow.WindowState == WindowState.Minimized) _mainWindow.WindowState = WindowState.Normal;
        _mainWindow.Activate();
    }

    private void ShowPreviewFile(string path)
    {
        if (!File.Exists(path) && !Directory.Exists(path)) return;
        if (_previewWindow is null)
        {
            _previewWindow = new PreviewWindow();
            _previewWindow.Closed += (_, _) => _previewWindow = null;
        }
        if (!_previewWindow.IsVisible) _previewWindow.Show();
        _previewWindow.Activate();
        _ = _previewWindow.LoadPathAsync(path);
    }

    public void ExitApplication()
    {
        _exiting = true;
        _spaceHook?.Dispose();
        _spaceHook = null;
        _previewWindow?.Close();
        _trayIcon?.Dispose();
        Shutdown();
    }

    public bool IsExiting => _exiting;

    protected override void OnExit(ExitEventArgs e)
    {
        _spaceHook?.Dispose();
        _trayIcon?.Dispose();
        base.OnExit(e);
    }
}
