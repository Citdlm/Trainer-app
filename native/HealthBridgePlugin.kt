package com.citi.entrenolucia

import androidx.activity.result.ActivityResult
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.NutritionRecord
import androidx.health.connect.client.records.metadata.Metadata
import androidx.health.connect.client.units.Energy
import androidx.health.connect.client.units.Mass
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.ZoneId

@CapacitorPlugin(name = "HealthBridge")
class HealthBridgePlugin : Plugin() {
    private val scope = CoroutineScope(Dispatchers.Main + SupervisorJob())
    private val perms = setOf(
        HealthPermission.getWritePermission(NutritionRecord::class),
        HealthPermission.getWritePermission(ExerciseSessionRecord::class),
        HealthPermission.getReadPermission(HeartRateRecord::class)
    )

    private fun client() = HealthConnectClient.getOrCreate(context)
    private fun available() = HealthConnectClient.getSdkStatus(context) == HealthConnectClient.SDK_AVAILABLE

    @PluginMethod
    fun status(call: PluginCall) {
        scope.launch {
            val ok = available()
            val granted = ok && client().permissionController.getGrantedPermissions().containsAll(perms)
            call.resolve(JSObject().put("available", ok).put("granted", granted))
        }
    }

    @PluginMethod
    fun requestAccess(call: PluginCall) {
        if (!available()) { call.reject("Health Connect no disponible"); return }
        val intent = PermissionController.createRequestPermissionResultContract().createIntent(context, perms)
        startActivityForResult(call, intent, "onPerms")
    }

    @ActivityCallback
    private fun onPerms(call: PluginCall?, result: ActivityResult) {
        if (call != null) status(call)
    }

    @PluginMethod
    fun writeNutrition(call: PluginCall) {
        val kcal = call.getDouble("kcal") ?: run { call.reject("falta kcal"); return }
        val t = Instant.ofEpochMilli(call.getLong("time") ?: System.currentTimeMillis())
        val off = ZoneId.systemDefault().rules.getOffset(t)
        val rec = NutritionRecord(
            startTime = t, startZoneOffset = off,
            endTime = t.plusSeconds(60), endZoneOffset = off,
            energy = Energy.kilocalories(kcal),
            protein = call.getDouble("protein")?.let { Mass.grams(it) },
            totalCarbohydrate = call.getDouble("carbs")?.let { Mass.grams(it) },
            totalFat = call.getDouble("fat")?.let { Mass.grams(it) },
            name = call.getString("name"),
            metadata = Metadata.manualEntry()
        )
        write(call, rec)
    }

    @PluginMethod
    fun writeWorkout(call: PluginCall) {
        val s = Instant.ofEpochMilli(call.getLong("start") ?: run { call.reject("falta start"); return })
        val e = Instant.ofEpochMilli(call.getLong("end") ?: run { call.reject("falta end"); return })
        val zs = ZoneId.systemDefault().rules.getOffset(s)
        val ze = ZoneId.systemDefault().rules.getOffset(e)
        val rec = ExerciseSessionRecord(
            startTime = s, startZoneOffset = zs, endTime = e, endZoneOffset = ze,
            exerciseType = ExerciseSessionRecord.EXERCISE_TYPE_STRENGTH_TRAINING,
            title = call.getString("title"),
            metadata = Metadata.manualEntry()
        )
        write(call, rec)
    }

    private fun write(call: PluginCall, rec: androidx.health.connect.client.records.Record) {
        scope.launch {
            try {
                client().insertRecords(listOf(rec))
                call.resolve()
            } catch (ex: Exception) {
                call.reject(ex.message ?: "error al escribir")
            }
        }
    }

    @PluginMethod
    fun readHeartRate(call: PluginCall) {
        val s = Instant.ofEpochMilli(call.getLong("start") ?: run { call.reject("falta start"); return })
        val e = Instant.ofEpochMilli(call.getLong("end") ?: run { call.reject("falta end"); return })
        scope.launch {
            try {
                val res = client().readRecords(ReadRecordsRequest(HeartRateRecord::class, TimeRangeFilter.between(s, e)))
                val bpm = res.records.flatMap { it.samples }.map { it.beatsPerMinute }
                val avg: Double = if (bpm.isEmpty()) 0.0 else bpm.average()
                val max: Long = bpm.maxOrNull() ?: 0L
                call.resolve(JSObject().put("count", bpm.size).put("avg", avg).put("max", max))
            } catch (ex: Exception) {
                call.reject(ex.message ?: "error al leer")
            }
        }
    }

    @PluginMethod
    fun updateWidget(call: PluginCall) {
        val e = context.getSharedPreferences("widget", android.content.Context.MODE_PRIVATE).edit()
        listOf("day", "kcal", "goal", "real", "rec").forEach { e.putString(it, call.getString(it)) }
        e.apply()
        CalorieWidget.refresh(context)
        call.resolve()
    }

    @PluginMethod
    fun authenticate(call: PluginCall) {
        val act = activity as FragmentActivity
        val auth = BiometricManager.Authenticators.BIOMETRIC_STRONG or BiometricManager.Authenticators.DEVICE_CREDENTIAL
        if (BiometricManager.from(context).canAuthenticate(auth) != BiometricManager.BIOMETRIC_SUCCESS) {
            call.reject("sin huella ni bloqueo configurado"); return
        }
        act.runOnUiThread {
            val prompt = BiometricPrompt(act, ContextCompat.getMainExecutor(context), object : BiometricPrompt.AuthenticationCallback() {
                override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) { call.resolve() }
                override fun onAuthenticationError(errorCode: Int, errString: CharSequence) { call.reject(errString.toString()) }
            })
            prompt.authenticate(
                BiometricPrompt.PromptInfo.Builder()
                    .setTitle("Trainer").setSubtitle("Desbloquea con tu huella o PIN")
                    .setAllowedAuthenticators(auth).build()
            )
        }
    }
}
