// Prepara android/app/build.gradle para firmar en modo release (se ejecuta en GitHub Actions)
const fs=require('fs');const f='android/app/build.gradle';let s=fs.readFileSync(f,'utf8');const run=process.env.RUN||'1';
s=s.replace(/versionCode\s+\d+/,`versionCode ${run}`).replace(/versionName\s+"[^"]*"/,`versionName "1.${run}"`);
s=s.replace(/buildTypes\s*\{\s*release\s*\{/,m=>m+'\n            signingConfig signingConfigs.release');
s=s.replace(/buildTypes\s*\{/,'signingConfigs {\n        release {\n            storeFile System.getenv("KS_PATH") ? file(System.getenv("KS_PATH")) : null\n            storePassword System.getenv("KS_PASS")\n            keyAlias System.getenv("KS_ALIAS")\n            keyPassword System.getenv("KS_PASS")\n        }\n    }\n    buildTypes {');
fs.writeFileSync(f,s);console.log('gradle listo, versionCode',run);
