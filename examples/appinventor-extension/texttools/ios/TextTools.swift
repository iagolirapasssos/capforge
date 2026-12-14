import Foundation

/// iOS side of the TextTools extension. The class name matches the Java class,
/// so App Inventor finds it on iOS, and each block is an @objc member with the
/// same name.
@objc public class TextTools: NonvisibleComponent {
  private var separator = " "

  @objc public override init(_ container: ComponentContainer) {
    super.init(container)
  }

  @objc public var Separator: String {
    get { return separator }
    set { separator = newValue }
  }

  @objc public func Reverse(_ text: String) -> String {
    return String(text.reversed())
  }

  @objc public func WordCount(_ text: String) -> Int32 {
    return Int32(text.split(whereSeparator: { $0.isWhitespace }).count)
  }

  @objc public func JoinWords(_ first: String, _ second: String) -> String {
    let result = first + separator + second
    Joined(result)
    return result
  }

  @objc public func Joined(_ result: String) {
    EventDispatcher.dispatchEvent(of: self, called: "Joined", arguments: result as NSString)
  }
}
