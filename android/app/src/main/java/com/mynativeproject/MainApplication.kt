package com.mynativeproject

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.load
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.facebook.react.defaults.DefaultReactNativeHost
import com.facebook.react.flipper.ReactNativeFlipper
import com.facebook.soloader.SoLoader
import java.io.File
import android.util.Log

class MainApplication : Application(), ReactApplication {

  override val reactNativeHost: ReactNativeHost =
      object : DefaultReactNativeHost(this) {
        override fun getPackages(): List<ReactPackage> =
            PackageList(this).packages.apply {
              // Packages that cannot be autolinked yet can be added manually here, for example:
              // add(MyReactNativePackage())
            }

        override fun getJSMainModuleName(): String = "index"

        override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG

        override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED
        override val isHermesEnabled: Boolean = BuildConfig.IS_HERMES_ENABLED
         override fun getJSBundleFile(): String? {
          val updateDir = File(applicationContext.filesDir, "update")
          val bundleDir = File(applicationContext.filesDir, "bundle")
          val backupDir = File(applicationContext.filesDir, "backup")

          val updateFile = File(updateDir, "index.android.bundle")
          val liveFile = File(bundleDir, "index.android.bundle")
          val backupFile = File(backupDir, "index.android.bundle")
          val crashMarker = File(updateDir, "rollback_marker.txt")
          val appliedMarker = File(applicationContext.filesDir, "update_applied_marker.txt")

          val resultPath = when {
            crashMarker.exists() -> {
              Log.d("JSBundle", "Crash detected. Rolling back to backup.")
              updateFile.delete()
              crashMarker.delete()
              if (backupFile.exists()) backupFile.absolutePath else null
            }
            liveFile.exists() -> {
              Log.d("JSBundle", "Loading LIVE bundle: ${liveFile.absolutePath}")
              liveFile.absolutePath
            }
            backupFile.exists() -> {
              Log.d("JSBundle", "Live bundle not found. Falling back to BACKUP.")
              backupFile.absolutePath
            }
            else -> null
          }

          // ✅ If app loaded LIVE bundle successfully, mark update as applied
          if (resultPath == liveFile.absolutePath && !appliedMarker.exists()) {
            try {
              appliedMarker.writeText("done")
              Log.d("JSBundle", "Update successfully applied. Marker written.")
            } catch (e: Exception) {
              Log.d("JSBundle", "Failed to write update applied marker", e)
            }
          }
          Log.d("JSBundle", "Resulting JS Bundle Path: $resultPath")
          return resultPath
        }
      }

  override val reactHost: ReactHost
    get() = getDefaultReactHost(this.applicationContext, reactNativeHost)

  override fun onCreate() {
    super.onCreate()
    SoLoader.init(this, false)
    if (BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
      // If you opted-in for the New Architecture, we load the native entry point for this app.
      load()
    }
    ReactNativeFlipper.initializeFlipper(this, reactNativeHost.reactInstanceManager)
  }
}
