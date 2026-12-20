#!/usr/bin/env python3
"""Reproducible offline-first Android APK builder for the 4 Cat series games.

Uses the local Android SDK (aapt2, d8, zipalign, apksigner), JDK 17 (javac, keytool),
and Pillow to generate supersampled custom cat icons + Adaptive Icons and signed APKs
without Gradle or npm overhead.
"""

from __future__ import annotations

import hashlib
import math
import os
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
BUILDER_DIR = ROOT / "android-cat-builder"
BUILD_ROOT = BUILDER_DIR / "build"
APK_OUT_DIR = ROOT / "apk"

GAMES = [
    {
        "slug": "cat-bubble",
        "pkg": "com.yuzebin.catbubble",
        "label": "喵喵泡泡湾",
        "theme_color": "#0d315c",
        "icon_bg": "#1d8ad8",
        "bg_top": "#2a9be0",
        "bg_bot": "#0c355c",
    },
    {
        "slug": "cat-tank",
        "pkg": "com.yuzebin.cattank",
        "label": "喵喵坦克湾",
        "theme_color": "#0d315c",
        "icon_bg": "#1f7db8",
        "bg_top": "#2a9be0",
        "bg_bot": "#143b5e",
    },
    {
        "slug": "cat-defense",
        "pkg": "com.yuzebin.catdefense",
        "label": "喵喵防线湾",
        "theme_color": "#0d315c",
        "icon_bg": "#2b9e56",
        "bg_top": "#38b6d9",
        "bg_bot": "#2d7d43",
    },
    {
        "slug": "cat-rush",
        "pkg": "com.yuzebin.catrush",
        "label": "喵喵冲锋湾",
        "theme_color": "#0d315c",
        "icon_bg": "#1f88c9",
        "bg_top": "#f29b6b",
        "bg_bot": "#14385c",
    },
]

ICON_DENSITIES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}


def find_sdk() -> tuple[Path, Path, Path]:
    sdk = Path(os.environ.get("ANDROID_HOME") or os.environ.get("ANDROID_SDK_ROOT") or (Path.home() / "Library/Android/sdk"))
    if not sdk.is_dir():
        raise FileNotFoundError(f"Android SDK not found at {sdk}")

    bt_dir = sdk / "build-tools"
    preferred_bt = bt_dir / "35.0.0"
    if preferred_bt.is_dir():
        build_tools = preferred_bt
    else:
        candidates = sorted([p for p in bt_dir.iterdir() if p.is_dir()], key=lambda p: p.name)
        if not candidates:
            raise FileNotFoundError(f"No build-tools found under {bt_dir}")
        build_tools = candidates[-1]

    plat_dir = sdk / "platforms"
    preferred_plat = plat_dir / "android-35" / "android.jar"
    if preferred_plat.is_file():
        android_jar = preferred_plat
    else:
        plats = sorted([p / "android.jar" for p in plat_dir.iterdir() if (p / "android.jar").is_file()], key=lambda p: p.parent.name)
        if not plats:
            raise FileNotFoundError(f"No android.jar found under {plat_dir}")
        android_jar = plats[-1]

    return sdk, build_tools, android_jar


def find_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
        "/System/Library/Fonts/SFNSRounded.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ]
    for fp in candidates:
        if Path(fp).is_file():
            try:
                return ImageFont.truetype(fp, size)
            except OSError:
                continue
    return ImageFont.load_default()


def hex_rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def make_gradient(size: int, top_hex: str, bot_hex: str) -> Image.Image:
    t = hex_rgb(top_hex)
    b = hex_rgb(bot_hex)
    img = Image.new("RGBA", (size, size))
    px = img.load()
    for y in range(size):
        k = y / max(1, size - 1)
        r = int(t[0] + (b[0] - t[0]) * k)
        g = int(t[1] + (b[1] - t[1]) * k)
        bl = int(t[2] + (b[2] - t[2]) * k)
        for x in range(size):
            px[x, y] = (r, g, bl, 255)
    return img


def draw_cat_head(
    d: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    rad: float,
    fur: tuple[int, int, int],
    ear_inner: tuple[int, int, int],
    outline: tuple[int, int, int] = (52, 24, 38),
    lw: int = 12,
    happy: bool = True,
    stripes: tuple[int, int, int] | None = None,
) -> None:
    # Ears
    l_ear = [(cx - rad * 0.88, cy - rad * 0.25), (cx - rad * 0.96, cy - rad * 1.12), (cx - rad * 0.22, cy - rad * 0.78)]
    r_ear = [(cx + rad * 0.88, cy - rad * 0.25), (cx + rad * 0.96, cy - rad * 1.12), (cx + rad * 0.22, cy - rad * 0.78)]
    d.polygon(l_ear, fill=fur, outline=outline, width=lw)
    d.polygon(r_ear, fill=fur, outline=outline, width=lw)
    l_in = [(cx - rad * 0.72, cy - rad * 0.42), (cx - rad * 0.78, cy - rad * 0.92), (cx - rad * 0.36, cy - rad * 0.68)]
    r_in = [(cx + rad * 0.72, cy - rad * 0.42), (cx + rad * 0.78, cy - rad * 0.92), (cx + rad * 0.36, cy - rad * 0.68)]
    d.polygon(l_in, fill=ear_inner)
    d.polygon(r_in, fill=ear_inner)

    # Head circle
    d.ellipse([cx - rad, cy - rad * 0.92, cx + rad, cy + rad * 0.92], fill=fur, outline=outline, width=lw)

    # Forehead stripes
    if stripes:
        for ox, w in [(-0.22, 0.08), (0.0, 0.11), (0.22, 0.08)]:
            d.rounded_rectangle(
                [cx + rad * (ox - w / 2), cy - rad * 0.82, cx + rad * (ox + w / 2), cy - rad * 0.44],
                radius=max(2, int(rad * 0.06)),
                fill=stripes,
            )

    # Cheeks
    ck_r = rad * 0.18
    for sx in (-1, 1):
        d.ellipse([cx + sx * rad * 0.56 - ck_r, cy + rad * 0.12 - ck_r * 0.7, cx + sx * rad * 0.56 + ck_r, cy + rad * 0.12 + ck_r * 0.7], fill=(255, 168, 186, 220))

    # Eyes
    ey = cy - rad * 0.02
    er = rad * 0.13
    for sx in (-1, 1):
        ex = cx + sx * rad * 0.36
        d.ellipse([ex - er, ey - er * 1.05, ex + er, ey + er * 1.05], fill=(42, 24, 48))
        d.ellipse([ex - er * 0.45, ey - er * 0.62, ex + er * 0.18, ey - er * 0.02], fill=(255, 255, 255))

    # Nose & smile
    ny = cy + rad * 0.22
    nr = rad * 0.09
    d.ellipse([cx - nr, ny - nr * 0.75, cx + nr, ny + nr * 0.75], fill=(238, 108, 138))
    if happy:
        sw = max(4, int(lw * 0.6))
        d.arc([cx - rad * 0.24, ny + rad * 0.02, cx, ny + rad * 0.26], 10, 170, fill=outline, width=sw)
        d.arc([cx, ny + rad * 0.02, cx + rad * 0.24, ny + rad * 0.26], 10, 170, fill=outline, width=sw)


def render_icon_art(slug: str, canvas_size: int = 768, safe_scale: float = 1.0) -> Image.Image:
    """Draws supersampled foreground art centered in a transparent square."""
    img = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    cx = cy = canvas_size / 2
    s = (canvas_size / 512.0) * safe_scale

    if slug == "cat-bubble":
        # Pearl-glass bubble backdrop
        br = 186 * s
        d.ellipse([cx - br, cy - br, cx + br, cy + br], fill=(255, 168, 206, 86), outline=(255, 248, 210, 235), width=max(4, int(12 * s)))
        d.ellipse([cx - br * 0.9, cy - br * 0.9, cx + br * 0.9, cy + br * 0.9], fill=(255, 198, 224, 155), outline=(255, 106, 164, 240), width=max(3, int(9 * s)))
        # Smiling cream-pink kitty inside bubble
        draw_cat_head(d, cx, cy + 16 * s, 114 * s, (255, 244, 234), (255, 162, 190), lw=max(3, int(9 * s)))
        # Specular glass arcs & stars
        d.arc([cx - br * 0.78, cy - br * 0.78, cx + br * 0.45, cy + br * 0.45], 200, 255, fill=(255, 255, 255, 235), width=max(4, int(18 * s)))
        d.ellipse([cx + 88 * s, cy - 118 * s, cx + 114 * s, cy - 92 * s], fill=(255, 255, 255, 220))
        d.ellipse([cx - 122 * s, cy - 134 * s, cx - 84 * s, cy - 96 * s], fill=(255, 255, 255, 210))

    elif slug == "cat-tank":
        # Golden brass hull medallion
        mr = 182 * s
        d.ellipse([cx - mr, cy - mr, cx + mr, cy + mr], fill=(16, 48, 86, 225), outline=(245, 198, 84, 255), width=max(4, int(16 * s)))
        # Treads
        for side in (-1, 1):
            tx = cx + side * 98 * s
            d.rounded_rectangle([tx - 28 * s, cy - 58 * s, tx + 28 * s, cy + 116 * s], radius=int(18 * s), fill=(88, 56, 30), outline=(42, 24, 12), width=max(3, int(8 * s)))
        # Cannon barrel pointing up
        d.rounded_rectangle([cx - 22 * s, cy - 166 * s, cx + 22 * s, cy - 54 * s], radius=int(10 * s), fill=(255, 212, 82), outline=(92, 52, 8), width=max(3, int(8 * s)))
        d.rounded_rectangle([cx - 30 * s, cy - 174 * s, cx + 30 * s, cy - 144 * s], radius=int(8 * s), fill=(255, 240, 152), outline=(92, 52, 8), width=max(3, int(7 * s)))
        # Tank body
        d.rounded_rectangle([cx - 88 * s, cy - 56 * s, cx + 88 * s, cy + 112 * s], radius=int(28 * s), fill=(244, 168, 42), outline=(92, 50, 8), width=max(3, int(10 * s)))
        # Sunny orange captain kitty popping out of turret
        draw_cat_head(d, cx, cy + 28 * s, 78 * s, (255, 206, 108), (255, 148, 138), lw=max(3, int(8 * s)), stripes=(224, 118, 28))

    elif slug == "cat-defense":
        # Coastal wooden barricade base
        d.rounded_rectangle([cx - 178 * s, cy + 66 * s, cx + 178 * s, cy + 124 * s], radius=int(22 * s), fill=(138, 86, 44), outline=(58, 32, 12), width=max(3, int(8 * s)))
        # Tri-color cat squad behind barricade
        draw_cat_head(d, cx - 96 * s, cy + 32 * s, 64 * s, (255, 202, 92), (255, 150, 146), lw=max(3, int(7 * s)), stripes=(224, 118, 28))
        draw_cat_head(d, cx + 96 * s, cy + 32 * s, 64 * s, (108, 192, 255), (255, 182, 202), lw=max(3, int(7 * s)))
        draw_cat_head(d, cx, cy + 8 * s, 76 * s, (118, 234, 142), (255, 186, 196), lw=max(3, int(8 * s)))
        # Crisp emerald x3 multiplier badge floating top
        bw, bh = 166 * s, 82 * s
        by = cy - 118 * s
        d.rounded_rectangle([cx - bw / 2, by - bh / 2, cx + bw / 2, by + bh / 2], radius=int(24 * s), fill=(32, 204, 112), outline=(248, 255, 200), width=max(3, int(10 * s)))
        fnt = find_font(max(12, int(58 * s)))
        d.text((cx, by - 2 * s), "x3", font=fnt, fill=(255, 255, 255), anchor="mm", stroke_width=max(2, int(5 * s)), stroke_fill=(14, 72, 42))

    elif slug == "cat-rush":
        # Radiant golden rush shield behind +99 gate & crowned kitty
        d.rounded_rectangle([cx - 148 * s, cy - 168 * s, cx + 148 * s, cy + 16 * s], radius=int(34 * s), fill=(255, 212, 66), outline=(255, 252, 210), width=max(4, int(12 * s)))
        fnt = find_font(max(12, int(92 * s)))
        d.text((cx, cy - 86 * s), "+99", font=fnt, fill=(255, 255, 255), anchor="mm", stroke_width=max(2, int(7 * s)), stroke_fill=(112, 54, 4))
        # Crowned cream hero cat surging forward
        draw_cat_head(d, cx, cy + 62 * s, 98 * s, (255, 244, 210), (255, 166, 186), lw=max(3, int(9 * s)))
        # Golden crown
        cy_c = cy - 8 * s
        crown = [
            (cx - 56 * s, cy_c),
            (cx - 64 * s, cy_c - 48 * s),
            (cx - 22 * s, cy_c - 22 * s),
            (cx, cy_c - 58 * s),
            (cx + 22 * s, cy_c - 22 * s),
            (cx + 64 * s, cy_c - 48 * s),
            (cx + 56 * s, cy_c),
        ]
        d.polygon(crown, fill=(255, 218, 52), outline=(112, 58, 6), width=max(3, int(7 * s)))

    return img


def generate_icons(game: dict, res_dir: Path) -> None:
    slug = game["slug"]
    base_size = 768

    # Adaptive icon foreground (432x432 with safe-zone scaling)
    fg_hi = render_icon_art(slug, base_size, safe_scale=0.66)
    fg = fg_hi.resize((432, 432), Image.Resampling.LANCZOS)
    nodpi = res_dir / "drawable-nodpi"
    nodpi.mkdir(parents=True, exist_ok=True)
    fg.save(nodpi / "ic_launcher_fg.png", "PNG")

    # Legacy rounded-square launcher icon
    bg_hi = make_gradient(base_size, game["bg_top"], game["bg_bot"])
    # Subtle sunlit radial highlight at top
    hl = Image.new("RGBA", (base_size, base_size), (0, 0, 0, 0))
    hd = ImageDraw.Draw(hl, "RGBA")
    hd.ellipse([base_size * 0.1, -base_size * 0.25, base_size * 0.9, base_size * 0.55], fill=(255, 252, 220, 75))
    bg_hi = Image.alpha_composite(bg_hi, hl)
    art_hi = render_icon_art(slug, base_size, safe_scale=0.88)
    composed = Image.alpha_composite(bg_hi, art_hi)

    # Rounded mask for crisp legacy launcher silhouette
    mask = Image.new("L", (base_size, base_size), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle([12, 12, base_size - 12, base_size - 12], radius=int(base_size * 0.22), fill=255)
    final_hi = Image.new("RGBA", (base_size, base_size), (0, 0, 0, 0))
    final_hi.paste(composed, (0, 0), mask)

    for folder, px in ICON_DENSITIES.items():
        d = res_dir / folder
        d.mkdir(parents=True, exist_ok=True)
        icon = final_hi.resize((px, px), Image.Resampling.LANCZOS)
        icon.save(d / "ic_launcher.png", "PNG")

    # Adaptive icon XMLs (API 26+)
    anydpi = res_dir / "mipmap-anydpi-v26"
    anydpi.mkdir(parents=True, exist_ok=True)
    adaptive_xml = """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_bg" />
    <foreground android:drawable="@drawable/ic_launcher_fg" />
</adaptive-icon>
"""
    (anydpi / "ic_launcher.xml").write_text(adaptive_xml, encoding="utf-8")
    (anydpi / "ic_launcher_round.xml").write_text(adaptive_xml, encoding="utf-8")


def write_resources(game: dict, res_dir: Path) -> None:
    vals = res_dir / "values"
    vals.mkdir(parents=True, exist_ok=True)
    (vals / "colors.xml").write_text(
        f"""<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_bg">{game['icon_bg']}</color>
    <color name="window_bg">{game['theme_color']}</color>
</resources>
""",
        encoding="utf-8",
    )
    (vals / "styles.xml").write_text(
        """<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme" parent="@android:style/Theme.NoTitleBar.Fullscreen">
        <item name="android:windowBackground">@color/window_bg</item>
        <item name="android:colorBackground">@color/window_bg</item>
        <item name="android:windowFullscreen">true</item>
        <item name="android:windowContentOverlay">@null</item>
    </style>
</resources>
""",
        encoding="utf-8",
    )
    generate_icons(game, res_dir)


def write_manifest(game: dict, manifest_path: Path) -> None:
    manifest_path.write_text(
        f"""<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="{game['pkg']}"
    android:versionCode="1"
    android:versionName="1.0.0">

    <uses-sdk
        android:minSdkVersion="24"
        android:targetSdkVersion="35" />

    <application
        android:label="{game['label']}"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher"
        android:theme="@style/AppTheme"
        android:hardwareAccelerated="true"
        android:allowBackup="true"
        android:supportsRtl="true">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:screenOrientation="portrait"
            android:launchMode="singleTask"
            android:configChanges="orientation|screenSize|screenLayout|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
""",
        encoding="utf-8",
    )


def write_main_activity(game: dict, src_dir: Path) -> Path:
    pkg_dir = src_dir.joinpath(*game["pkg"].split("."))
    pkg_dir.mkdir(parents=True, exist_ok=True)
    java_path = pkg_dir / "MainActivity.java"
    java_path.write_text(
        f"""package {game['pkg']};

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

public class MainActivity extends Activity {{
    private WebView webView;
    private long lastBackMs = 0L;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {{
        super.onCreate(savedInstanceState);
        Window w = getWindow();
        w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {{
            WindowManager.LayoutParams lp = w.getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            w.setAttributes(lp);
        }}

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("{game['theme_color']}"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setLongClickable(false);
        webView.setOnLongClickListener(v -> true);

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true);
        s.setAllowFileAccessFromFileURLs(true);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        String ua = s.getUserAgentString();
        if (ua == null || !ua.contains("CatBayAPK")) {{
            s.setUserAgentString((ua == null ? "" : ua + " ") + "CatBayAPK/1.0");
        }}

        webView.setWebViewClient(new WebViewClient() {{
            private boolean shouldBlockUrl(Uri uri) {{
                if (uri == null) {{
                    return true;
                }}
                String scheme = uri.getScheme();
                if (scheme == null) {{
                    return true;
                }}
                if ("about".equals(scheme) || "data".equals(scheme) || "blob".equals(scheme)) {{
                    return false;
                }}
                if ("file".equals(scheme)) {{
                    String path = uri.getPath();
                    return path == null || !path.startsWith("/android_asset/") || path.contains("..");
                }}
                return true;
            }}

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {{
                return shouldBlockUrl(request != null ? request.getUrl() : null);
            }}

            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView view, String url) {{
                return shouldBlockUrl(url != null ? Uri.parse(url) : null);
            }}
        }});
        webView.setWebChromeClient(new WebChromeClient());
        setContentView(webView);
        applyImmersiveMode();
        webView.loadUrl("file:///android_asset/index.html");
    }}

    private void applyImmersiveMode() {{
        View decor = getWindow().getDecorView();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {{
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController ctrl = decor.getWindowInsetsController();
            if (ctrl != null) {{
                ctrl.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                ctrl.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }}
        }} else {{
            decor.setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            );
        }}
    }}

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {{
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {{
            applyImmersiveMode();
        }}
    }}

    @Override
    protected void onPause() {{
        super.onPause();
        if (webView != null) {{
            webView.onPause();
            webView.pauseTimers();
        }}
    }}

    @Override
    protected void onResume() {{
        super.onResume();
        if (webView != null) {{
            webView.resumeTimers();
            webView.onResume();
        }}
        applyImmersiveMode();
    }}

    @Override
    protected void onDestroy() {{
        if (webView != null) {{
            webView.destroy();
            webView = null;
        }}
        super.onDestroy();
    }}

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {{
        long now = System.currentTimeMillis();
        if (now - lastBackMs < 2000L) {{
            super.onBackPressed();
        }} else {{
            lastBackMs = now;
            Toast.makeText(this, "再按一次返回退出游戏", Toast.LENGTH_SHORT).show();
        }}
    }}
}}
""",
        encoding="utf-8",
    )
    return java_path


def run(cmd: list[str]) -> None:
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print("CMD FAILED:", " ".join(cmd), file=sys.stderr)
        if res.stdout:
            print(res.stdout, file=sys.stderr)
        if res.stderr:
            print(res.stderr, file=sys.stderr)
        raise RuntimeError(f"Command failed with exit code {res.returncode}")


def ensure_keystore() -> tuple[Path, str, str, str]:
    ks_path = Path(os.environ.get("APK_KEYSTORE") or (BUILDER_DIR / "cat-games.keystore"))
    alias = os.environ.get("APK_KEY_ALIAS") or "catgames"
    store_pass = os.environ.get("APK_STORE_PASS") or "catgames2026"
    key_pass = os.environ.get("APK_KEY_PASS") or store_pass
    if not ks_path.is_file():
        ks_path.parent.mkdir(parents=True, exist_ok=True)
        run([
            "keytool", "-genkeypair", "-v",
            "-keystore", str(ks_path),
            "-alias", alias,
            "-keyalg", "RSA",
            "-keysize", "2048",
            "-validity", "10000",
            "-storepass", store_pass,
            "-keypass", key_pass,
            "-dname", "CN=Cat Bay Games, OU=Mobile, O=yuzebin, L=Bay, S=Coastal, C=CN",
        ])
    return ks_path, alias, store_pass, key_pass


def build_one(game: dict, build_tools: Path, android_jar: Path, ks_info: tuple[Path, str, str, str]) -> Path:
    slug = game["slug"]
    src_html = ROOT / slug / "index.html"
    if not src_html.is_file():
        raise FileNotFoundError(f"Missing game HTML: {src_html}")

    work = BUILD_ROOT / slug
    if work.exists():
        shutil.rmtree(work)
    res_dir = work / "res"
    assets_dir = work / "assets"
    gen_dir = work / "gen"
    src_dir = work / "src"
    classes_dir = work / "classes"
    dex_dir = work / "dex"
    for d in (res_dir, assets_dir, gen_dir, src_dir, classes_dir, dex_dir):
        d.mkdir(parents=True, exist_ok=True)

    # Copy single-file game HTML unchanged
    shutil.copy2(src_html, assets_dir / "index.html")
    write_resources(game, res_dir)
    manifest_path = work / "AndroidManifest.xml"
    write_manifest(game, manifest_path)
    java_path = write_main_activity(game, src_dir)

    aapt2 = str(build_tools / "aapt2")
    d8 = str(build_tools / "d8")
    zipalign = str(build_tools / "zipalign")
    apksigner = str(build_tools / "apksigner")

    res_zip = work / "res.zip"
    unaligned_apk = work / "unaligned.apk"
    aligned_apk = work / "aligned.apk"

    # 1. Compile resources
    run([aapt2, "compile", "--dir", str(res_dir), "-o", str(res_zip)])
    # 2. Link resources + manifest + assets + generate R.java
    run([
        aapt2, "link",
        "-o", str(unaligned_apk),
        "-I", str(android_jar),
        "--manifest", str(manifest_path),
        "-A", str(assets_dir),
        "--java", str(gen_dir),
        "--min-sdk-version", "24",
        "--target-sdk-version", "35",
        "--version-code", "1",
        "--version-name", "1.0.0",
        str(res_zip),
    ])

    # 3. Compile Java sources
    r_java_files = [str(p) for p in gen_dir.rglob("*.java")]
    run([
        "javac",
        "-source", "1.8",
        "-target", "1.8",
        "-encoding", "UTF-8",
        "-classpath", str(android_jar),
        "-d", str(classes_dir),
        str(java_path),
        *r_java_files,
    ])

    # 4. Dex bytecode
    class_files = [str(p) for p in classes_dir.rglob("*.class")]
    run([d8, "--min-api", "24", "--lib", str(android_jar), "--output", str(dex_dir), *class_files])

    # 5. Inject classes.dex into APK
    dex_path = dex_dir / "classes.dex"
    with zipfile.ZipFile(unaligned_apk, "a", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.write(dex_path, "classes.dex")

    # 6. Zipalign on 4-byte boundary (page-aligned for shared libs)
    run([zipalign, "-p", "-f", "4", str(unaligned_apk), str(aligned_apk)])

    # 7. Sign with v1 + v2 + v3 schemes
    APK_OUT_DIR.mkdir(parents=True, exist_ok=True)
    out_apk = APK_OUT_DIR / f"{slug}.apk"
    ks_path, alias, store_pass, key_pass = ks_info
    run([
        apksigner, "sign",
        "--ks", str(ks_path),
        "--ks-key-alias", alias,
        "--ks-pass", f"pass:{store_pass}",
        "--key-pass", f"pass:{key_pass}",
        "--v1-signing-enabled", "true",
        "--v2-signing-enabled", "true",
        "--v3-signing-enabled", "true",
        "--out", str(out_apk),
        str(aligned_apk),
    ])
    idsig = Path(f"{out_apk}.idsig")
    if idsig.exists():
        idsig.unlink()

    # Quick byte-for-byte HTML integrity check inside packaged APK
    src_sha = hashlib.sha256(src_html.read_bytes()).hexdigest()
    with zipfile.ZipFile(out_apk, "r") as zf:
        apk_sha = hashlib.sha256(zf.read("assets/index.html")).hexdigest()
    if src_sha != apk_sha:
        raise RuntimeError(f"Asset SHA mismatch for {slug}")

    size_kb = out_apk.stat().st_size / 1024
    print(f"BUILT {out_apk.relative_to(ROOT)}  ({size_kb:.1f} KB)  pkg={game['pkg']}  label={game['label']}  sha256_ok=true")
    return out_apk


def main() -> None:
    requested = sys.argv[1:]
    if requested:
        by_slug = {g["slug"]: g for g in GAMES}
        unknown = [s for s in requested if s not in by_slug]
        if unknown:
            raise SystemExit(f"Unknown game slug(s): {', '.join(unknown)}. Valid: {', '.join(by_slug)}")
        selected = [by_slug[s] for s in requested]
    else:
        selected = GAMES

    sdk, build_tools, android_jar = find_sdk()
    print(f"SDK={sdk}  BUILD_TOOLS={build_tools.name}  PLATFORM={android_jar.parent.name}")
    ks_info = ensure_keystore()
    for g in selected:
        build_one(g, build_tools, android_jar, ks_info)


if __name__ == "__main__":
    main()
