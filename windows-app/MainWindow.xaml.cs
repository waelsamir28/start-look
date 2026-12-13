using System.Diagnostics;
using System.IO;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text.Json;
using System.Windows;
using WpfApplication = System.Windows.Application;
using WpfMessageBox = System.Windows.MessageBox;

namespace StartLook;

public partial class MainWindow : Window
{
    private const string Repo = "waelsamir28/start-look";
    private const string ReleasesUrl = "https://github.com/waelsamir28/start-look/releases";
    private static readonly HttpClient Http = CreateHttpClient();
    private ReleaseInfo? _release;
    private bool _checking;

    public MainWindow()
    {
        InitializeComponent();
        Loaded += async (_, _) => await CheckForUpdatesAsync();
    }

    private static HttpClient CreateHttpClient()
    {
        var client = new HttpClient { Timeout = TimeSpan.FromMinutes(5) };
        client.DefaultRequestHeaders.UserAgent.Add(new ProductInfoHeaderValue("START-LOOK", "3.0.0"));
        client.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/vnd.github+json"));
        return client;
    }

    private async void CheckButton_Click(object sender, RoutedEventArgs e) => await CheckForUpdatesAsync();

    public async void CheckForUpdatesFromTray() => await CheckForUpdatesAsync();

    private async Task CheckForUpdatesAsync()
    {
        if (_checking) return;
        _checking = true;
        CheckButton.IsEnabled = false;
        StatusText.Text = "Contacting GitHub Releases over HTTPS…";
        VersionText.Text = "Checking…";
        try
        {
            using var response = await Http.GetAsync($"https://api.github.com/repos/{Repo}/releases/latest");
            if (response.StatusCode == System.Net.HttpStatusCode.NotFound)
            {
                _release = null;
                VersionText.Text = "No published release yet";
                PublishedText.Text = "Create a GitHub release to distribute the Windows installer.";
                ReleaseNotesText.Text = "There are no public releases available yet.";
                StatusText.Text = "No release was found. You can still open the repository release page.";
                InstallButton.IsEnabled = false;
                return;
            }
            response.EnsureSuccessStatusCode();
            await using var stream = await response.Content.ReadAsStreamAsync();
            using var document = await JsonDocument.ParseAsync(stream);
            var root = document.RootElement;
            var tag = GetString(root, "tag_name") ?? "Unknown version";
            var name = GetString(root, "name") ?? tag;
            var body = GetString(root, "body") ?? "No release notes were provided.";
            var published = GetString(root, "published_at");
            var assets = new List<ReleaseAsset>();
            if (root.TryGetProperty("assets", out var assetsJson) && assetsJson.ValueKind == JsonValueKind.Array)
            {
                foreach (var asset in assetsJson.EnumerateArray())
                {
                    var assetName = GetString(asset, "name");
                    var url = GetString(asset, "browser_download_url");
                    if (!string.IsNullOrWhiteSpace(assetName) && Uri.TryCreate(url, UriKind.Absolute, out var uri) && uri.Scheme == Uri.UriSchemeHttps)
                        assets.Add(new ReleaseAsset(assetName, uri));
                }
            }
            _release = new ReleaseInfo(tag, name, body, assets);
            VersionText.Text = name;
            PublishedText.Text = published is not null && DateTimeOffset.TryParse(published, out var date)
                ? $"{tag} · published {date.ToLocalTime():d MMM yyyy}"
                : tag;
            ReleaseNotesText.Text = string.IsNullOrWhiteSpace(body) ? "No release notes were provided." : body.Trim();

            var hasSetup = assets.Any(a => a.Name.Equals("START-LOOK-Setup.exe", StringComparison.OrdinalIgnoreCase));
            var hasChecksums = assets.Any(a => a.Name.Equals("SHA256SUMS.txt", StringComparison.OrdinalIgnoreCase));
            InstallButton.IsEnabled = hasSetup && hasChecksums;
            StatusText.Text = hasSetup && hasChecksums
                ? "Installer and SHA-256 checksum are available. The downloaded setup will be verified before it can be opened."
                : "This release does not have both START-LOOK-Setup.exe and SHA256SUMS.txt attached yet.";
        }
        catch (Exception ex)
        {
            _release = null;
            VersionText.Text = "Could not check releases";
            PublishedText.Text = "Check your internet connection and try again.";
            ReleaseNotesText.Text = "Release information could not be loaded.";
            StatusText.Text = ex is HttpRequestException
                ? "GitHub could not be reached. Check your connection or open the release page."
                : $"Update check failed: {ex.Message}";
            InstallButton.IsEnabled = false;
        }
        finally
        {
            _checking = false;
            CheckButton.IsEnabled = true;
        }
    }

    private async void InstallButton_Click(object sender, RoutedEventArgs e)
    {
        if (_release is null) return;
        var setup = _release.Assets.FirstOrDefault(a => a.Name.Equals("START-LOOK-Setup.exe", StringComparison.OrdinalIgnoreCase));
        var checksum = _release.Assets.FirstOrDefault(a => a.Name.Equals("SHA256SUMS.txt", StringComparison.OrdinalIgnoreCase));
        if (setup is null || checksum is null) return;

        InstallButton.IsEnabled = false;
        StatusText.Text = "Downloading installer and checksum…";
        string? installerPath = null;
        try
        {
            var folder = Path.Combine(Path.GetTempPath(), "START-LOOK", _release.Tag.Replace('/', '_'));
            Directory.CreateDirectory(folder);
            installerPath = Path.Combine(folder, setup.Name);
            var checksumPath = Path.Combine(folder, checksum.Name);
            await DownloadToFileAsync(setup.Url, installerPath);
            await DownloadToFileAsync(checksum.Url, checksumPath);

            var expectedHash = await GetExpectedHashAsync(checksumPath, setup.Name);
            if (expectedHash is null)
                throw new InvalidDataException("SHA256SUMS.txt did not contain a hash for the installer.");
            await using var file = File.OpenRead(installerPath);
            var actualHash = Convert.ToHexString(await SHA256.HashDataAsync(file));
            if (!CryptographicOperations.FixedTimeEquals(Convert.FromHexString(expectedHash), Convert.FromHexString(actualHash)))
                throw new CryptographicException("The installer checksum does not match. The file will not be opened.");

            var choice = WpfMessageBox.Show(
                $"The installer passed its SHA-256 integrity check.\n\nRelease: {_release.Tag}\nSHA-256: {actualHash}\n\nOpen the installer now? Windows may ask you to confirm installation.",
                "Verified START LOOK installer",
                MessageBoxButton.YesNo,
                MessageBoxImage.Information);
            if (choice == MessageBoxResult.Yes)
            {
                Process.Start(new ProcessStartInfo(installerPath) { UseShellExecute = true });
                StatusText.Text = "Checksum verified. The installer was opened with your confirmation.";
            }
            else
            {
                StatusText.Text = "Checksum verified. Installation was not started.";
            }
        }
        catch (Exception ex)
        {
            StatusText.Text = $"Download or verification failed. The installer was not opened. {ex.Message}";
            WpfMessageBox.Show(StatusText.Text, "Could not verify installer", MessageBoxButton.OK, MessageBoxImage.Warning);
        }
        finally
        {
            InstallButton.IsEnabled = _release is not null &&
                _release.Assets.Any(a => a.Name.Equals("START-LOOK-Setup.exe", StringComparison.OrdinalIgnoreCase)) &&
                _release.Assets.Any(a => a.Name.Equals("SHA256SUMS.txt", StringComparison.OrdinalIgnoreCase));
        }
    }

    private static async Task DownloadToFileAsync(Uri uri, string path)
    {
        using var response = await Http.GetAsync(uri, HttpCompletionOption.ResponseHeadersRead);
        response.EnsureSuccessStatusCode();
        await using var input = await response.Content.ReadAsStreamAsync();
        await using var output = new FileStream(path, FileMode.Create, FileAccess.Write, FileShare.None, 81920, useAsync: true);
        await input.CopyToAsync(output);
    }

    private static async Task<string?> GetExpectedHashAsync(string checksumPath, string fileName)
    {
        foreach (var line in await File.ReadAllLinesAsync(checksumPath))
        {
            var parts = line.Trim().Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
            if (parts.Length >= 2 && parts[^1].TrimStart('*').Equals(fileName, StringComparison.OrdinalIgnoreCase) &&
                parts[0].Length == 64 && parts[0].All(Uri.IsHexDigit))
                return parts[0];
        }
        return null;
    }

    private static string? GetString(JsonElement element, string property) =>
        element.TryGetProperty(property, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() : null;

    private void OpenReleases_Click(object sender, RoutedEventArgs e) =>
        Process.Start(new ProcessStartInfo(ReleasesUrl) { UseShellExecute = true });

    private void Window_Closing(object? sender, System.ComponentModel.CancelEventArgs e)
    {
        if ((WpfApplication.Current as App)?.IsExiting == true) return;
        e.Cancel = true;
        Hide();
    }

    private sealed record ReleaseInfo(string Tag, string Name, string Body, List<ReleaseAsset> Assets);
    private sealed record ReleaseAsset(string Name, Uri Url);
}
