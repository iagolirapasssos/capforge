import Foundation
import UIKit

/// iOS side of DeviceInfo: same class name and same block names as the Java file.
@objc public class DeviceInfo: NonvisibleComponent {

  @objc public override init(_ container: ComponentContainer) {
    super.init(container)
  }

  @objc public var Platform: String {
    return "iOS"
  }

  @objc public var Model: String {
    return UIDevice.current.model
  }

  @objc public var SystemVersion: String {
    return UIDevice.current.systemVersion
  }

  @objc public var Language: String {
    return Locale.preferredLanguages.first.map { String($0.prefix(2)) } ?? "en"
  }

  @objc public func Summary() -> String {
    return "\(Platform) \(SystemVersion), \(Model), \(Language)"
  }
}
