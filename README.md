# Trainer

App Android (Capacitor) con 4 fases de entrenamiento, calentamiento y estiramiento, registro de comida con IA (foto + texto) y envío a Samsung Health vía Health Connect.

## Compilar en GitHub
1. Crea un repo, sube todo este contenido y haz push a `main`.
2. Pestaña **Actions** → "Compilar APK" (corre solo con el push; también "Run workflow").
3. Al terminar, entra a **Releases** del repo, descarga `trainer.apk` en la tablet/celular (permite "instalar apps desconocidas").

## Usarla
- **Ajustes**: pega tu API key de Anthropic y toca "Conectar y dar permisos" (Health Connect).
- **Samsung Health** → Ajustes → Health Connect → permisos: deja que lea Nutrición y Ejercicio de "Entreno Lucía".
- La API key vive solo en el dispositivo (localStorage). Para uso personal está bien; no publiques el APK con una clave dentro.

## Estructura
- `www/index.html`: toda la app (fases, entrenos, comida, ajustes).
- `native/`: plugin Kotlin que escribe NutritionRecord y ExerciseSessionRecord en Health Connect + parche de Gradle/Manifest.
- `.github/workflows/android.yml`: genera el proyecto Android, aplica el parche y compila.

## Novedades
- Racha semanal, visuales animados de cada ejercicio con zonas trabajadas, avatar por medidas, recordatorios (notificaciones locales), bloqueo con huella y pulsaciones del Galaxy Watch 7 vía Health Connect.
