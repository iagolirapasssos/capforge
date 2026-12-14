package com.capforge.deviceinfo;

import android.os.Build;
import com.google.appinventor.components.annotations.DesignerComponent;
import com.google.appinventor.components.annotations.PropertyCategory;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.annotations.SimpleObject;
import com.google.appinventor.components.annotations.SimpleProperty;
import com.google.appinventor.components.common.ComponentCategory;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import java.util.Locale;

@DesignerComponent(version = 1,
    description = "Model, system and language of the phone, on Android and iOS.",
    category = ComponentCategory.EXTENSION,
    nonVisible = true,
    iconName = "images/extension.png")
@SimpleObject(external = true)
public class DeviceInfo extends AndroidNonvisibleComponent {

  public DeviceInfo(ComponentContainer container) {
    super(container.$form());
  }

  @SimpleProperty(category = PropertyCategory.BEHAVIOR,
      description = "Android or iOS.")
  public String Platform() {
    return "Android";
  }

  @SimpleProperty(category = PropertyCategory.BEHAVIOR,
      description = "The phone's model, such as Pixel 8 or iPhone.")
  public String Model() {
    return Build.MANUFACTURER + " " + Build.MODEL;
  }

  @SimpleProperty(category = PropertyCategory.BEHAVIOR,
      description = "The version of the operating system, such as 14 or 17.4.")
  public String SystemVersion() {
    return Build.VERSION.RELEASE;
  }

  @SimpleProperty(category = PropertyCategory.BEHAVIOR,
      description = "The phone's language code, such as pt or en.")
  public String Language() {
    return Locale.getDefault().getLanguage();
  }

  @SimpleFunction(description = "One line that describes the phone.")
  public String Summary() {
    return Platform() + " " + SystemVersion() + ", " + Model() + ", " + Language();
  }
}
