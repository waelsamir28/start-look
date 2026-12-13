using System.Drawing;
using System.Windows;
using Forms = System.Windows.Forms;
using WpfApplication = System.Windows.Application;

namespace StartLook;

public partial class App : WpfApplication
{
    private Forms.NotifyIcon? _trayIcon;
    private MainWindow? _mainWindow;
    private bool _exiting;

    protected override void OnStartup(StartupEventArgs e)
    {
        base.OnStartup(e);
        _mainWindow = WpfApplication.Current.MainWindow as StartLook.MainWindow;
        _trayIcon = new Forms.NotifyIcon
        {
            Text = "START LOOK",
            Icon = Icon.ExtractAssociatedIcon(Environment.ProcessPath!) ?? SystemIcons.Application,
            Visible = true,
            ContextMenuStrip = new Forms.ContextMenuStrip()
        };
        _trayIcon.ContextMenuStrip.Items.Add("Open START LOOK", null, (_, _) => ShowMainWindow());
        _trayIcon.ContextMenuStrip.Items.Add("Check for updates", null, (_, _) =>
        {
            ShowMainWindow();
            _mainWindow?.CheckForUpdatesFromTray();
        });
        _trayIcon.ContextMenuStrip.Items.Add(new Forms.ToolStripSeparator());
        _trayIcon.ContextMenuStrip.Items.Add("Exit", null, (_, _) => ExitApplication());
        _trayIcon.DoubleClick += (_, _) => ShowMainWindow();

        if (e.Args.Contains("--tray", StringComparer.OrdinalIgnoreCase))
        {
            _mainWindow.Hide();
        }
    }

    public void ShowMainWindow()
    {
        if (_mainWindow is null) return;
        _mainWindow.Show();
        if (_mainWindow.WindowState == WindowState.Minimized) _mainWindow.WindowState = WindowState.Normal;
        _mainWindow.Activate();
    }

    public void ExitApplication()
    {
        _exiting = true;
        _trayIcon?.Dispose();
        Shutdown();
    }

    public bool IsExiting => _exiting;

    protected override void OnExit(ExitEventArgs e)
    {
        _trayIcon?.Dispose();
        base.OnExit(e);
    }
}
