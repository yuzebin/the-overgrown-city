# 猫咪系列安卓 APK 打包工具

使用本机 Android SDK（`aapt2` / `d8` / `zipalign` / `apksigner`）、JDK 17（`javac` / `keytool`）和 Python Pillow，零 Gradle / 零 npm 依赖一键打包四款离线单机安卓 APK（体积约 130–200 KB）。

## 包含游戏
| 游戏 | 包名 | 输出 APK |
| --- | --- | --- |
| `#21` 喵喵泡泡湾 | `com.yuzebin.catbubble` | `apk/cat-bubble.apk` |
| `#22` 喵喵坦克湾 | `com.yuzebin.cattank` | `apk/cat-tank.apk` |
| `#24` 喵喵防线湾 | `com.yuzebin.catdefense` | `apk/cat-defense.apk` |
| `#25` 喵喵冲锋湾 | `com.yuzebin.catrush` | `apk/cat-rush.apk` |

## 一键构建
```bash
python3 android-cat-builder/build_apks.py
```

如需使用自己的正式签名证书，可通过环境变量覆盖：
```bash
APK_KEYSTORE=/path/to/release.keystore \
APK_KEY_ALIAS=myalias \
APK_STORE_PASS='***' \
APK_KEY_PASS='***' \
python3 android-cat-builder/build_apks.py
```

## 说明
- 仅请求零危险权限（无联网、无存储、无定位），游戏资源 100% 内置 `assets/<slug>/index.html`；若页面引用 `../cat-bay-suite/cat-bay-kit.{css,js}`，打包器会自动将共享套件打入 `assets/cat-bay-suite/` 并通过 `file:///android_asset/` 离线解析。
- 竖屏全屏沉浸式 WebView（兼容刘海屏与 API 24–35），双击返回键 2 秒内退出。
- `android-cat-builder/build/` 与 `*.keystore` 已加入 `.gitignore`，不会提交入库。
