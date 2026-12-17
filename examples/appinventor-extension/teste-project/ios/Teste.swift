import Foundation

/// iOS side of Teste. Keep the class name and every block name the same as in
/// the Android code.
@objc public class Teste: NonvisibleComponent {

  @objc public override init(_ container: ComponentContainer) {
    super.init(container)
  }

  /// Returns the sum of all integers from the given list.
  @objc public func SumAll(_ listOfInts: YailList) -> Int32 {
    var sum: Int32 = 0
    for item in listOfInts {
      if let number = item as? NSNumber {
        sum += number.int32Value
      }
    }
    return sum
  }
}
