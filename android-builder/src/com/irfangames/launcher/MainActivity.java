package com.irfangames.launcher;

import android.app.Activity;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JsPromptResult;
import android.webkit.JsResult;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    private WebView webView;
    private LocalAssetServer server;
    private View customView;
    private WebChromeClient.CustomViewCallback customViewCallback;
    private FrameLayout rootLayout;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }

        rootLayout = new FrameLayout(this);
        rootLayout.setBackgroundColor(Color.BLACK);

        webView = new WebView(this);
        webView.setBackgroundColor(Color.BLACK);
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        rootLayout.addView(webView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT));

        setContentView(rootLayout);
        enableImmersiveMode();
        configureWebView();

        try {
            server = new LocalAssetServer(getAssets());
            int port = server.start();
            webView.loadUrl("http://127.0.0.1:" + port + "/index.html");
        } catch (IOException e) {
            webView.loadUrl("file:///android_asset/game/index.html");
        }
    }

    private void configureWebView() {
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setSupportZoom(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        }

        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            cm.setAcceptThirdPartyCookies(webView, true);
        }

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return false;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                    request.grant(request.getResources());
                }
            }

            @Override
            public boolean onJsAlert(WebView view, String url, String message, JsResult result) {
                result.confirm();
                return true;
            }

            @Override
            public boolean onJsConfirm(WebView view, String url, String message, JsResult result) {
                result.confirm();
                return true;
            }

            @Override
            public boolean onJsPrompt(WebView view, String url, String message, String defaultValue, JsPromptResult result) {
                result.confirm(defaultValue != null ? defaultValue : "");
                return true;
            }

            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                if (customView != null) {
                    callback.onCustomViewHidden();
                    return;
                }
                customView = view;
                customViewCallback = callback;
                webView.setVisibility(View.GONE);
                rootLayout.addView(customView, new FrameLayout.LayoutParams(
                        FrameLayout.LayoutParams.MATCH_PARENT,
                        FrameLayout.LayoutParams.MATCH_PARENT));
            }

            @Override
            public void onHideCustomView() {
                if (customView == null) return;
                rootLayout.removeView(customView);
                customView = null;
                webView.setVisibility(View.VISIBLE);
                if (customViewCallback != null) {
                    customViewCallback.onCustomViewHidden();
                }
            }
        });
    }

    private void enableImmersiveMode() {
        View decor = getWindow().getDecorView();
        decor.setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
        );
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            enableImmersiveMode();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (webView != null) {
            webView.onPause();
            webView.pauseTimers();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
            webView.resumeTimers();
        }
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK && webView != null && webView.canGoBack()) {
            webView.goBack();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    protected void onDestroy() {
        if (server != null) {
            server.stop();
        }
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }

    private static class LocalAssetServer {
        private final AssetManager assets;
        private ServerSocket serverSocket;
        private ExecutorService pool;
        private volatile boolean running;

        private static final Map<String, String> MIME_TYPES = new HashMap<>();
        static {
            MIME_TYPES.put("html", "text/html; charset=utf-8");
            MIME_TYPES.put("htm", "text/html; charset=utf-8");
            MIME_TYPES.put("js", "application/javascript; charset=utf-8");
            MIME_TYPES.put("mjs", "application/javascript; charset=utf-8");
            MIME_TYPES.put("css", "text/css; charset=utf-8");
            MIME_TYPES.put("json", "application/json; charset=utf-8");
            MIME_TYPES.put("webmanifest", "application/manifest+json; charset=utf-8");
            MIME_TYPES.put("wasm", "application/wasm");
            MIME_TYPES.put("png", "image/png");
            MIME_TYPES.put("jpg", "image/jpeg");
            MIME_TYPES.put("jpeg", "image/jpeg");
            MIME_TYPES.put("webp", "image/webp");
            MIME_TYPES.put("gif", "image/gif");
            MIME_TYPES.put("svg", "image/svg+xml");
            MIME_TYPES.put("ico", "image/x-icon");
            MIME_TYPES.put("mp3", "audio/mpeg");
            MIME_TYPES.put("ogg", "audio/ogg");
            MIME_TYPES.put("webm", "audio/webm");
            MIME_TYPES.put("wav", "audio/wav");
            MIME_TYPES.put("m4a", "audio/mp4");
            MIME_TYPES.put("mp4", "video/mp4");
            MIME_TYPES.put("woff", "font/woff");
            MIME_TYPES.put("woff2", "font/woff2");
            MIME_TYPES.put("ttf", "font/ttf");
            MIME_TYPES.put("otf", "font/otf");
            MIME_TYPES.put("xml", "application/xml; charset=utf-8");
            MIME_TYPES.put("txt", "text/plain; charset=utf-8");
            MIME_TYPES.put("data", "application/octet-stream");
            MIME_TYPES.put("unityweb", "application/octet-stream");
            MIME_TYPES.put("bin", "application/octet-stream");
            MIME_TYPES.put("glb", "model/gltf-binary");
            MIME_TYPES.put("obj", "text/plain; charset=utf-8");
        }

        LocalAssetServer(AssetManager assets) {
            this.assets = assets;
        }

        int start() throws IOException {
            serverSocket = new ServerSocket(0, 64, InetAddress.getByName("127.0.0.1"));
            int port = serverSocket.getLocalPort();
            running = true;
            pool = Executors.newCachedThreadPool();
            Thread acceptThread = new Thread(() -> {
                while (running) {
                    try {
                        Socket client = serverSocket.accept();
                        pool.submit(() -> handleClient(client));
                    } catch (IOException e) {
                        if (running) break;
                    }
                }
            }, "LocalAssetServer-Accept");
            acceptThread.setDaemon(true);
            acceptThread.start();
            return port;
        }

        void stop() {
            running = false;
            try {
                if (serverSocket != null) serverSocket.close();
            } catch (IOException ignored) {
            }
            if (pool != null) {
                pool.shutdownNow();
            }
        }

        private void handleClient(Socket socket) {
            try (Socket s = socket) {
                InputStream in = new BufferedInputStream(s.getInputStream());
                String requestLine = readLine(in);
                if (requestLine == null || requestLine.isEmpty()) return;

                String[] parts = requestLine.split(" ");
                if (parts.length < 2) return;
                String method = parts[0].toUpperCase(Locale.ROOT);
                String rawUri = parts[1];

                String rangeHeader = null;
                String line;
                while ((line = readLine(in)) != null && !line.isEmpty()) {
                    if (line.regionMatches(true, 0, "Range:", 0, 6)) {
                        rangeHeader = line.substring(6).trim();
                    }
                }

                int qIdx = rawUri.indexOf('?');
                String rawPath = qIdx >= 0 ? rawUri.substring(0, qIdx) : rawUri;
                while (rawPath.startsWith("/")) rawPath = rawPath.substring(1);
                if (rawPath.isEmpty()) rawPath = "index.html";

                String decodedPath;
                try {
                    decodedPath = URLDecoder.decode(rawPath, "UTF-8");
                } catch (Exception e) {
                    decodedPath = rawPath;
                }

                // Prevent path traversal
                if (decodedPath.contains("..") || rawPath.contains("..")) {
                    sendStatus(s.getOutputStream(), "403 Forbidden", "text/plain", new byte[0]);
                    return;
                }

                String resolvedPath = findAssetPath(decodedPath, rawPath);
                if (resolvedPath == null && !decodedPath.endsWith("/")) {
                    resolvedPath = findAssetPath(decodedPath + "/index.html", rawPath + "/index.html");
                } else if (resolvedPath == null && decodedPath.endsWith("/")) {
                    resolvedPath = findAssetPath(decodedPath + "index.html", rawPath + "index.html");
                }

                OutputStream out = s.getOutputStream();
                if (resolvedPath == null) {
                    if ("favicon.ico".equals(decodedPath)) {
                        out.write("HTTP/1.1 204 No Content\r\nConnection: close\r\n\r\n".getBytes(StandardCharsets.US_ASCII));
                        out.flush();
                    } else {
                        byte[] msg = ("Not Found: " + decodedPath).getBytes(StandardCharsets.UTF_8);
                        sendStatus(out, "404 Not Found", "text/plain; charset=utf-8", msg);
                    }
                    return;
                }

                String encodingHeader = null;
                String mimeTarget = resolvedPath;
                String lower = resolvedPath.toLowerCase(Locale.ROOT);
                if (lower.endsWith(".gz")) {
                    encodingHeader = "gzip";
                    mimeTarget = resolvedPath.substring(0, resolvedPath.length() - 3);
                } else if (lower.endsWith(".br")) {
                    encodingHeader = "br";
                    mimeTarget = resolvedPath.substring(0, resolvedPath.length() - 3);
                }
                String contentType = guessMimeType(mimeTarget);

                long totalLength = getAssetLength(resolvedPath);
                if ("HEAD".equals(method)) {
                    writeHeaders(out, "200 OK", contentType, totalLength, encodingHeader, null);
                    out.flush();
                    return;
                }

                long start = 0;
                long end = totalLength - 1;
                boolean isRange = false;
                if (rangeHeader != null && rangeHeader.startsWith("bytes=") && totalLength > 0) {
                    String spec = rangeHeader.substring(6).split(",")[0].trim();
                    String[] bounds = spec.split("-", -1);
                    start = bounds[0].isEmpty() ? 0 : Long.parseLong(bounds[0]);
                    end = (bounds.length > 1 && !bounds[1].isEmpty()) ? Long.parseLong(bounds[1]) : totalLength - 1;
                    if (start < 0) start = 0;
                    if (end >= totalLength) end = totalLength - 1;
                    if (start <= end) {
                        isRange = true;
                    }
                }

                if (isRange) {
                    long len = end - start + 1;
                    String cr = "bytes " + start + "-" + end + "/" + totalLength;
                    writeHeaders(out, "206 Partial Content", contentType, len, encodingHeader, cr);
                    streamAsset(resolvedPath, out, start, len);
                } else {
                    writeHeaders(out, "200 OK", contentType, totalLength, encodingHeader, null);
                    streamAsset(resolvedPath, out, 0, totalLength);
                }
                out.flush();
            } catch (Exception ignored) {
            }
        }

        private String findAssetPath(String decodedPath, String rawPath) {
            String candidate = "game/" + decodedPath;
            try (InputStream is = assets.open(candidate)) {
                return candidate;
            } catch (IOException ignored) {
            }
            if (!rawPath.equals(decodedPath)) {
                String rawCandidate = "game/" + rawPath;
                try (InputStream is = assets.open(rawCandidate)) {
                    return rawCandidate;
                } catch (IOException ignored) {
                }
            }
            return null;
        }

        private long getAssetLength(String assetPath) throws IOException {
            try (android.content.res.AssetFileDescriptor afd = assets.openFd(assetPath)) {
                return afd.getLength();
            } catch (IOException ignored) {
            }
            long total = 0;
            byte[] buf = new byte[65536];
            try (InputStream is = assets.open(assetPath)) {
                int n;
                while ((n = is.read(buf)) != -1) {
                    total += n;
                }
            }
            return total;
        }

        private void streamAsset(String assetPath, OutputStream out, long offset, long length) throws IOException {
            try (InputStream is = assets.open(assetPath)) {
                long remainingSkip = offset;
                byte[] buf = new byte[65536];
                while (remainingSkip > 0) {
                    long skipped = is.skip(remainingSkip);
                    if (skipped <= 0) {
                        int n = is.read(buf, 0, (int) Math.min(buf.length, remainingSkip));
                        if (n < 0) break;
                        remainingSkip -= n;
                    } else {
                        remainingSkip -= skipped;
                    }
                }
                long remaining = length;
                while (remaining > 0) {
                    int n = is.read(buf, 0, (int) Math.min(buf.length, remaining));
                    if (n < 0) break;
                    out.write(buf, 0, n);
                    remaining -= n;
                }
            }
        }

        private static String guessMimeType(String path) {
            int dot = path.lastIndexOf('.');
            if (dot >= 0 && dot < path.length() - 1) {
                String ext = path.substring(dot + 1).toLowerCase(Locale.ROOT);
                String mime = MIME_TYPES.get(ext);
                if (mime != null) return mime;
            }
            return "application/octet-stream";
        }

        private static void writeHeaders(OutputStream out, String status, String contentType,
                                         long contentLength, String contentEncoding, String contentRange) throws IOException {
            StringBuilder sb = new StringBuilder();
            sb.append("HTTP/1.1 ").append(status).append("\r\n");
            sb.append("Content-Type: ").append(contentType).append("\r\n");
            sb.append("Content-Length: ").append(contentLength).append("\r\n");
            sb.append("Accept-Ranges: bytes\r\n");
            sb.append("Access-Control-Allow-Origin: *\r\n");
            if (contentEncoding != null) {
                sb.append("Content-Encoding: ").append(contentEncoding).append("\r\n");
            }
            if (contentRange != null) {
                sb.append("Content-Range: ").append(contentRange).append("\r\n");
            }
            sb.append("Connection: close\r\n\r\n");
            out.write(sb.toString().getBytes(StandardCharsets.US_ASCII));
        }

        private static void sendStatus(OutputStream out, String status, String contentType, byte[] body) throws IOException {
            writeHeaders(out, status, contentType, body.length, null, null);
            if (body.length > 0) out.write(body);
            out.flush();
        }

        private static String readLine(InputStream in) throws IOException {
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            int b;
            while ((b = in.read()) != -1) {
                if (b == '\n') break;
                if (b != '\r') baos.write(b);
            }
            if (b == -1 && baos.size() == 0) return null;
            return new String(baos.toByteArray(), StandardCharsets.US_ASCII);
        }
    }
}
