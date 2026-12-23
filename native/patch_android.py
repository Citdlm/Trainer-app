"""Parchea el proyecto generado por `npx cap add android` para Health Connect + Kotlin."""
import re, shutil, pathlib
A = pathlib.Path("android")

def sub(path, old, new, count=1):
    p = A / path
    s = p.read_text()
    assert old in s, f"no encontré {old!r} en {path}"
    p.write_text(s.replace(old, new, count))

sub("variables.gradle", "minSdkVersion = 24", "minSdkVersion = 26")
sub("build.gradle", "classpath 'com.android.tools.build:gradle:8.13.0'",
    "classpath 'com.android.tools.build:gradle:8.13.0'\n        classpath 'org.jetbrains.kotlin:kotlin-gradle-plugin:2.1.20'")
sub("app/build.gradle", "apply plugin: 'com.android.application'",
    "apply plugin: 'com.android.application'\napply plugin: 'kotlin-android'")
sub("app/build.gradle", "android {\n", "android {\n    kotlinOptions { jvmTarget = '21' }\n")
sub("app/build.gradle", "    implementation project(':capacitor-android')",
    "    implementation project(':capacitor-android')\n"
    "    implementation 'androidx.health.connect:connect-client:1.1.0'\n"
    "    implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0'\n"
    "    implementation 'androidx.biometric:biometric:1.1.0'")

m = A / "app/src/main/AndroidManifest.xml"
s = m.read_text()
s = s.replace("<application", """<queries><package android:name="com.google.android.apps.healthdata"/></queries>
    <application""", 1)
s = s.replace("""        </activity>
""", """            <intent-filter>
                <action android:name="androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE" />
            </intent-filter>
        </activity>

        <activity-alias
            android:name="ViewPermissionUsageActivity"
            android:exported="true"
            android:targetActivity=".MainActivity"
            android:permission="android.permission.START_VIEW_PERMISSION_USAGE">
            <intent-filter>
                <action android:name="android.intent.action.VIEW_PERMISSION_USAGE" />
                <category android:name="android.intent.category.HEALTH_PERMISSIONS" />
            </intent-filter>
        </activity-alias>
""", 1)
s = s.replace("</manifest>", """    <uses-permission android:name="android.permission.health.WRITE_NUTRITION" />
    <uses-permission android:name="android.permission.health.WRITE_EXERCISE" />
    <uses-permission android:name="android.permission.health.READ_HEART_RATE" />
    <uses-permission android:name="android.permission.USE_BIOMETRIC" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
</manifest>""")
m.write_text(s)

src = A / "app/src/main/java/com/citi/entrenolucia"
shutil.copy("native/HealthBridgePlugin.kt", src / "HealthBridgePlugin.kt")
shutil.copy("native/MainActivity.java", src / "MainActivity.java")
print("Parche aplicado")

# --- Icono y nombre ---
res = A / "app/src/main/res"
shutil.rmtree(res / "mipmap-anydpi-v26", ignore_errors=True)  # quita el icono adaptativo por defecto
for d in pathlib.Path("native/icons").glob("mipmap-*"):
    dest = res / d.name
    dest.mkdir(parents=True, exist_ok=True)
    for f in d.glob("*.png"):
        shutil.copy(f, dest / f.name)
    for old in dest.glob("ic_launcher*.webp"):
        old.unlink()
print("Icono aplicado")

# --- Widget 2x2 ---
shutil.copy("native/CalorieWidget.kt", src / "CalorieWidget.kt")
for name, folder in [("widget_cal.xml", "layout"), ("widget_cal_info.xml", "xml")]:
    (res / folder).mkdir(parents=True, exist_ok=True)
    shutil.copy("native/" + name, res / folder / name)
sub("app/src/main/AndroidManifest.xml", "</application>", """    <receiver android:name=".CalorieWidget" android:exported="false">
            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_cal_info" />
        </receiver>
    </application>""")
print("Widget aplicado")
