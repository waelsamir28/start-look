using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Text;
using System.Windows;
using System.Windows.Input;
using System.Windows.Media.Imaging;
using System.Xml.Linq;

namespace StartLook;

public partial class PreviewWindow : Window
{
    private static readonly HashSet<string> ImageExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".png", ".jpg", ".jpeg", ".gif", ".bmp", ".tif", ".tiff", ".ico"
    };
    private static readonly HashSet<string> WebExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".pdf", ".html", ".htm", ".svg", ".xhtml"
    };
    private static readonly HashSet<string> MediaExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".mp4", ".wmv", ".avi", ".mov", ".mp3", ".wav", ".wma", ".m4a", ".aac", ".mid", ".midi"
    };
    private static readonly HashSet<string> TextExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".txt", ".md", ".log", ".csv", ".tsv", ".json", ".xml", ".yml", ".yaml", ".ini", ".config",
        ".cs", ".xaml", ".html.cs", ".js", ".jsx", ".ts", ".tsx", ".css", ".scss", ".html", ".htm",
        ".py", ".java", ".c", ".h", ".cpp", ".hpp", ".rs", ".go", ".php", ".sql", ".sh", ".bat", ".ps1",
        ".toml", ".gitignore", ".editorconfig", ".sln", ".csproj", ".props", ".targets"
    };

    private string? _currentPath;
    private bool _mediaReady;

    public PreviewWindow()
    {
        InitializeComponent();
        MediaViewer.MediaOpened += (_, _) =>
        {
            _mediaReady = true;
            StatusText.Text = "Media ready · press Play";
        };
        MediaViewer.MediaFailed += (_, e) => ShowMessage("Can't play this media", e.ErrorException?.Message ?? "A compatible Windows codec may be required.");
    }

    public async Task LoadPathAsync(string path)
    {
        _currentPath = path;
        ResetView();
        FileNameText.Text = Path.GetFileName(path.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar));
        if (string.IsNullOrWhiteSpace(FileNameText.Text)) FileNameText.Text = path;
        Title = $"{FileNameText.Text} — START LOOK";

        try
        {
            if (Directory.Exists(path))
            {
                await ShowDirectoryAsync(path);
                return;
            }
            if (!File.Exists(path))
            {
                ShowMessage("File is no longer available", "The selected item may have been moved or deleted.");
                return;
            }

            var info = new FileInfo(path);
            var extension = info.Extension.ToLowerInvariant();
            FileDetailsText.Text = $"{FormatSize(info.Length)} · {extension.TrimStart('.').ToUpperInvariant()}";
            StatusText.Text = path;

            if (ImageExtensions.Contains(extension))
            {
                ShowImage(path);
                return;
            }
            if (extension.Equals(".docx", StringComparison.OrdinalIgnoreCase))
            {
                await ShowDocxAsync(path);
                return;
            }
            if (extension is ".zip" or ".cbz")
            {
                ShowZip(path);
                return;
            }
            if (WebExtensions.Contains(extension))
            {
                await ShowWebContentAsync(path);
                return;
            }
            if (MediaExtensions.Contains(extension))
            {
                ShowMedia(path);
                return;
            }
            if (TextExtensions.Contains(extension) || IsLikelyText(path, extension))
            {
                await ShowTextFileAsync(path, info.Length);
                return;
            }

            ShowMessage("File details", $"{info.Name}\n\nType: {DescribeType(extension)}\nSize: {FormatSize(info.Length)}\nModified: {info.LastWriteTime:g}\n\nThis format does not have a built-in content preview yet. Use Open file to launch its associated Windows app.");
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or InvalidDataException or ArgumentException)
        {
            ShowMessage("Preview unavailable", ex.Message);
        }
    }

    private void ResetView()
    {
        MediaViewer.Stop();
        MediaViewer.Source = null;
        _mediaReady = false;
        PlayButton.Visibility = Visibility.Collapsed;
        ImageViewer.Source = null;
        ImageViewer.Visibility = Visibility.Collapsed;
        TextViewer.Clear();
        TextViewer.Visibility = Visibility.Collapsed;
        MediaViewer.Visibility = Visibility.Collapsed;
        BrowserViewer.Visibility = Visibility.Collapsed;
        MessagePanel.Visibility = Visibility.Collapsed;
        StatusText.Text = "Loading preview…";
    }

    private void ShowImage(string path)
    {
        var bitmap = new BitmapImage();
        bitmap.BeginInit();
        bitmap.CacheOption = BitmapCacheOption.OnLoad;
        bitmap.DecodePixelWidth = 2600;
        bitmap.UriSource = new Uri(path, UriKind.Absolute);
        bitmap.EndInit();
        bitmap.Freeze();
        ImageViewer.Source = bitmap;
        ImageViewer.Visibility = Visibility.Visible;
        StatusText.Text = $"Image · {bitmap.PixelWidth} × {bitmap.PixelHeight}";
    }

    private async Task ShowWebContentAsync(string path)
    {
        BrowserViewer.Visibility = Visibility.Visible;
        try
        {
            await BrowserViewer.EnsureCoreWebView2Async();
            BrowserViewer.CoreWebView2.Settings.AreDefaultContextMenusEnabled = true;
            BrowserViewer.CoreWebView2.Settings.IsStatusBarEnabled = false;
            BrowserViewer.Source = new Uri(path, UriKind.Absolute);
            StatusText.Text = Path.GetExtension(path).Equals(".pdf", StringComparison.OrdinalIgnoreCase)
                ? "PDF document · scroll to navigate"
                : "Web document · local file";
        }
        catch (Exception ex)
        {
            BrowserViewer.Visibility = Visibility.Collapsed;
            ShowMessage("Preview runtime unavailable", $"Install the Microsoft Edge WebView2 Runtime to preview PDF and web documents.\n\n{ex.Message}");
        }
    }

    private void ShowMedia(string path)
    {
        MediaViewer.Visibility = Visibility.Visible;
        PlayButton.Visibility = Visibility.Visible;
        MediaViewer.Source = new Uri(path, UriKind.Absolute);
        StatusText.Text = "Media · press Play to start";
    }

    private void PlayButton_Click(object sender, RoutedEventArgs e)
    {
        if (!_mediaReady && MediaViewer.Source is null) return;
        try
        {
            if (MediaViewer.CanPause && MediaViewer.Position > TimeSpan.Zero && MediaViewer.NaturalDuration.HasTimeSpan &&
                MediaViewer.Position < MediaViewer.NaturalDuration.TimeSpan)
            {
                MediaViewer.Pause();
                PlayButton.Content = "Play";
            }
            else
            {
                MediaViewer.Play();
                PlayButton.Content = "Pause";
            }
        }
        catch (InvalidOperationException)
        {
            StatusText.Text = "Windows could not play this media format.";
        }
    }

    private async Task ShowTextFileAsync(string path, long length)
    {
        const long maxBytes = 2 * 1024 * 1024;
        if (length > maxBytes)
        {
            ShowMessage("Large text file", $"This file is {FormatSize(length)}. The built-in text preview is limited to 2 MB to keep the preview responsive. Open it in a text editor instead.");
            return;
        }
        TextViewer.Visibility = Visibility.Visible;
        TextViewer.Text = await File.ReadAllTextAsync(path, Encoding.UTF8);
        StatusText.Text = $"Text · {TextViewer.LineCount:N0} lines · UTF-8 / auto-detected BOM";
    }

    private async Task ShowDocxAsync(string path)
    {
        await using var stream = File.OpenRead(path);
        using var archive = new ZipArchive(stream, ZipArchiveMode.Read, leaveOpen: false);
        var document = archive.GetEntry("word/document.xml");
        if (document is null) throw new InvalidDataException("This file does not contain a Word document body.");
        await using var xmlStream = document.Open();
        var xml = await XDocument.LoadAsync(xmlStream, LoadOptions.None, CancellationToken.None);
        XNamespace word = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
        var paragraphs = xml.Descendants(word + "p")
            .Select(paragraph => string.Concat(paragraph.Descendants(word + "t").Select(text => text.Value)))
            .Where(text => !string.IsNullOrWhiteSpace(text));
        TextViewer.Visibility = Visibility.Visible;
        TextViewer.FontFamily = new System.Windows.Media.FontFamily("Cairo, Segoe UI");
        TextViewer.Text = string.Join(Environment.NewLine + Environment.NewLine, paragraphs);
        StatusText.Text = "Word document · extracted text preview";
    }

    private void ShowZip(string path)
    {
        using var archive = ZipFile.OpenRead(path);
        var entries = archive.Entries.Take(500).Select(entry =>
        {
            var isFolder = string.IsNullOrEmpty(entry.Name);
            var size = isFolder ? "" : FormatSize(entry.Length);
            return $"{(isFolder ? "▸" : "  ")} {entry.FullName}{(size.Length > 0 ? $"    {size}" : "")}";
        });
        TextViewer.Visibility = Visibility.Visible;
        TextViewer.Text = string.Join(Environment.NewLine, entries);
        StatusText.Text = $"ZIP archive · {archive.Entries.Count:N0} entries · showing up to 500";
    }

    private async Task ShowDirectoryAsync(string path)
    {
        var directory = new DirectoryInfo(path);
        FileDetailsText.Text = "Folder";
        var entries = await Task.Run(() => directory.EnumerateFileSystemInfos()
            .OrderByDescending(item => (item.Attributes & FileAttributes.Directory) != 0)
            .ThenBy(item => item.Name, StringComparer.OrdinalIgnoreCase)
            .Take(300)
            .Select(item =>
            {
                var folder = (item.Attributes & FileAttributes.Directory) != 0;
                var size = item is FileInfo file ? FormatSize(file.Length) : "Folder";
                return $"{(folder ? "▸" : "  ")} {item.Name}    {size}";
            }).ToList());
        TextViewer.Visibility = Visibility.Visible;
        TextViewer.Text = string.Join(Environment.NewLine, entries);
        StatusText.Text = $"Folder · showing {entries.Count:N0} items (limit 300)";
    }

    private void ShowMessage(string title, string body)
    {
        ImageViewer.Visibility = Visibility.Collapsed;
        BrowserViewer.Visibility = Visibility.Collapsed;
        MediaViewer.Visibility = Visibility.Collapsed;
        TextViewer.Visibility = Visibility.Collapsed;
        MessageTitle.Text = title;
        MessageBody.Text = body;
        MessagePanel.Visibility = Visibility.Visible;
        StatusText.Text = title;
    }

    private static bool IsLikelyText(string path, string extension)
    {
        if (string.IsNullOrEmpty(extension)) return false;
        try
        {
            using var stream = File.OpenRead(path);
            var sample = new byte[Math.Min(4096, (int)Math.Min(stream.Length, 4096))];
            var count = stream.Read(sample, 0, sample.Length);
            if (count == 0) return true;
            if (sample.AsSpan(0, count).Contains((byte)0)) return false;
            var controls = 0;
            for (var index = 0; index < count; index++)
            {
                var value = sample[index];
                if (value < 0x09 || value is > 0x0D and < 0x20) controls++;
            }
            return controls < count / 30;
        }
        catch (IOException)
        {
            return false;
        }
    }

    private static string DescribeType(string extension) => string.IsNullOrWhiteSpace(extension)
        ? "Unknown file"
        : $"{extension.TrimStart('.').ToUpperInvariant()} file";

    private static string FormatSize(long bytes) => bytes switch
    {
        < 1024 => $"{bytes} B",
        < 1024 * 1024 => $"{bytes / 1024d:0.#} KB",
        < 1024L * 1024 * 1024 => $"{bytes / (1024d * 1024):0.#} MB",
        _ => $"{bytes / (1024d * 1024 * 1024):0.#} GB"
    };

    private void TitleBar_MouseLeftButtonDown(object sender, MouseButtonEventArgs e)
    {
        if (e.ButtonState == MouseButtonState.Pressed) DragMove();
    }

    private void OpenFile_Click(object sender, RoutedEventArgs e)
    {
        if (string.IsNullOrWhiteSpace(_currentPath)) return;
        try { Process.Start(new ProcessStartInfo(_currentPath) { UseShellExecute = true }); }
        catch (Exception ex) { ShowMessage("Couldn't open file", ex.Message); }
    }

    private void CloseButton_Click(object sender, RoutedEventArgs e) => Close();
}

