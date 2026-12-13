# Builds NEXORA.apk without Gradle: aapt2 -> javac -> d8 -> zipalign -> apksigner.
$ErrorActionPreference = "Stop"
$root   = $PSScriptRoot
$jdk    = "D:\AndroidBuild\jdk17"
$sdk    = "D:\AndroidBuild\sdk"
$bt     = "$sdk\build-tools\34.0.0"
$jar    = "$sdk\platforms\android-34\android.jar"
$out    = "$root\build"
$env:JAVA_HOME = $jdk
$env:Path = "$jdk\bin;$env:Path"

function Run($exe, [string[]]$argv) {
    & $exe @argv
    if ($LASTEXITCODE -ne 0) { throw "$exe failed ($LASTEXITCODE)" }
}

if (Test-Path $out) { Remove-Item -Recurse -Force $out }
New-Item -ItemType Directory -Force "$out\gen", "$out\classes", "$out\dex" | Out-Null

"1/6 resources"
Run "$bt\aapt2.exe" @("compile", "--dir", "$root\res", "-o", "$out\res.zip")
Run "$bt\aapt2.exe" @("link", "-I", $jar, "--manifest", "$root\AndroidManifest.xml",
    "--min-sdk-version", "24", "--target-sdk-version", "34",
    "--version-code", "18", "--version-name", "4.5",
    "--java", "$out\gen", "-o", "$out\unsigned.apk", "$out\res.zip")

"2/6 javac"
$srcs = Get-ChildItem -Recurse -Filter *.java "$root\src", "$out\gen" | ForEach-Object { $_.FullName }
Run "$jdk\bin\javac.exe" (@("-encoding", "UTF-8", "--release", "11",
    "-classpath", $jar, "-d", "$out\classes") + $srcs)

"3/6 d8"
$classes = Get-ChildItem -Recurse -Filter *.class "$out\classes" | ForEach-Object { $_.FullName }
Run "$bt\d8.bat" (@("--release", "--min-api", "24", "--lib", $jar, "--output", "$out\dex") + $classes)

"4/6 add dex + assets"
Push-Location "$out\dex"
Run "$bt\aapt.exe" @("add", "$out\unsigned.apk", "classes.dex")
Pop-Location
# The shared NEXORA web app (app/) goes into assets/app. Added with forward-slash paths
# (aapt2 -A on Windows stores backslashes, which Android can't find).
$stage = "$out\stage"
New-Item -ItemType Directory -Force "$stage\assets" | Out-Null
Copy-Item -Recurse "$root\app" "$stage\assets\app"
Push-Location $stage
$assets = Get-ChildItem -Recurse -File "$stage\assets" | ForEach-Object { $_.FullName.Substring($stage.Length + 1).Replace('\', '/') }
Run "$bt\aapt.exe" (@("add", "-0", "ttf", "$out\unsigned.apk") + $assets)
Pop-Location

"5/6 zipalign"
Run "$bt\zipalign.exe" @("-p", "-f", "4", "$out\unsigned.apk", "$out\aligned.apk")

"6/6 sign"
$ks = "$root\signing\imagetopdf.jks"
# The keystore and its password live in signing\ (kept out of git). Back this folder up: without it,
# new APKs will not install over the old app.
$pwFile = "$root\signing\keystore-password.txt"
if (-not (Test-Path $pwFile)) { throw "Missing $pwFile (keystore password)" }
$pw = (Get-Content -Raw $pwFile).Trim()
if (-not (Test-Path $ks)) {
    New-Item -ItemType Directory -Force "$root\signing" | Out-Null
    Run "$jdk\bin\keytool.exe" @("-genkeypair", "-keystore", $ks, "-storepass", $pw, "-keypass", $pw,
        "-alias", "imagetopdf", "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000",
        "-dname", "CN=Image to PDF, O=Personal, C=PK")
}
Run "$bt\apksigner.bat" @("sign", "--ks", $ks, "--ks-pass", "pass:$pw", "--key-pass", "pass:$pw",
    "--out", "$root\NEXORA.apk", "$out\aligned.apk")
Run "$bt\apksigner.bat" @("verify", "$root\NEXORA.apk")
"APK ready: $root\NEXORA.apk  ($([math]::Round((Get-Item "$root\NEXORA.apk").Length/1KB)) KB)"
