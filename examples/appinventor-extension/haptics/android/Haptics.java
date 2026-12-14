package com.capforge.haptics;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import com.google.appinventor.components.annotations.DesignerComponent;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.annotations.SimpleObject;
import com.google.appinventor.components.annotations.UsesPermissions;
import com.google.appinventor.components.common.ComponentCategory;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

@DesignerComponent(version = 1,
    description = "Vibration and touch feedback, on Android and iOS.",
    category = ComponentCategory.EXTENSION,
    nonVisible = true,
    iconName = "images/extension.png")
@SimpleObject(external = true)
@UsesPermissions(permissionNames = "android.permission.VIBRATE")
public class Haptics extends AndroidNonvisibleComponent {
  private final Vibrator vibrator;

  public Haptics(ComponentContainer container) {
    super(container.$form());
    vibrator = (Vibrator) container.$context().getSystemService(Context.VIBRATOR_SERVICE);
  }

  private void buzz(long millis, int amplitude) {
    if (vibrator == null) {
      return;
    }
    if (Build.VERSION.SDK_INT >= 26) {
      vibrator.vibrate(VibrationEffect.createOneShot(millis, amplitude));
    } else {
      vibrator.vibrate(millis);
    }
  }

  @SimpleFunction(description = "Vibrates for the given milliseconds.")
  public void Vibrate(int milliseconds) {
    buzz(Math.max(1, milliseconds), 255);
  }

  @SimpleFunction(description = "A short, light tap, as when a button is pressed.")
  public void Tap() {
    buzz(15, 80);
  }

  @SimpleFunction(description = "A stronger tap, to confirm an action.")
  public void Impact() {
    buzz(40, 255);
  }
}
