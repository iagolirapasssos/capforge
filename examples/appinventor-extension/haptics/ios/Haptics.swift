import AudioToolbox
import Foundation
import UIKit

/// iOS side of Haptics. iOS has no vibration length, so Vibrate plays the
/// system vibration; Tap and Impact use the Taptic Engine.
@objc public class Haptics: NonvisibleComponent {

  @objc public override init(_ container: ComponentContainer) {
    super.init(container)
  }

  @objc public func Vibrate(_ milliseconds: Int32) {
    AudioServicesPlaySystemSound(kSystemSoundID_Vibrate)
  }

  @objc public func Tap() {
    let generator = UIImpactFeedbackGenerator(style: .light)
    generator.prepare()
    generator.impactOccurred()
  }

  @objc public func Impact() {
    let generator = UIImpactFeedbackGenerator(style: .heavy)
    generator.prepare()
    generator.impactOccurred()
  }
}
