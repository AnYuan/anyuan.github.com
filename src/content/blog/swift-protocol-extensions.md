---
title: "Protocol Extensions"
date: 2015-10-02T08:30:37Z
description: "节译 Mike Ash 对 Swift 2 Protocol Extensions 的讲解，介绍协议默认实现、类型约束、静态与动态分发差异及可选协议方法的实现方式。"
category: "技术"
tags: ["Swift", "iOS"]
legacyPath: "/2015/10/02/Protocol-Extensions/"
draft: false
---

> 注：本文写于 2015 年，节译自 Mike Ash 探讨 Swift 2 新特性的文章。文中的 `CollectionType`、`Generator` 等 API 名称基于 Swift 2 语法（在后续 Swift 版本中已演进为 `Collection`、`Iterator` 等），内容经整理润色后归档保留。

## 资源推荐

* [Protocol-Oriented Programming in Swift](https://developer.apple.com/videos/wwdc/2015/?id=408)：WWDC 2015 Session
* [The Best of What's New in Swift](https://www.mikeash.com/pyblog/friday-qa-2015-06-19-the-best-of-whats-new-in-swift.html)
* [Protocol Oriented Programming in the Real World](http://matthewpalmer.net/blog/2015/08/30/protocol-oriented-programming-in-the-real-world/)
* [Locksmith](https://github.com/matthewpalmer/Locksmith)：A powerful, protocol-oriented library for working with the keychain in Swift.
* [Blurable](https://github.com/FlexMonkey/Blurable)：Apply a Gaussian Blur to any `UIView` with Swift Protocol Extensions.

本文为 [The Best of What's New in Swift](https://www.mikeash.com/pyblog/friday-qa-2015-06-19-the-best-of-whats-new-in-swift.html) 中关于 Protocol Extensions 部分的翻译。

## Protocol Extensions

在 Swift 2.0 之前，无论是 Objective-C 还是 Swift，protocol（协议）中都只能包含方法声明。protocol 只包含接口定义，即一堆等待遵守类型去实现的方法。而在 Swift 2 中使用 protocol extensions（协议扩展），protocol 既可以包含声明，也可以包含实现。

经常会有很多功能性方法适用于一整类对象。例如，所有集合类型都可以拥有一个映射（`map`）方法，将集合内的元素逐一转换并创建一个新的映射后集合对象。在 Swift 2 之前，有两种方式可以达到这种能力：

* 在 protocol 中声明方法，并要求对应的遵守类型各自实现自己的方法
* 全局函数

Cocoa 基本采用的是第一种方案。虽然这些方法可能不太适合成为某个 protocol 的一部分，但 Cocoa 的集合对象普遍都有一个 `enumerateObjectsUsingBlock:` 方法，每个集合类型各自提供实现。

Swift 2 之前采用的是第二种方案，即像 `map` 这样的全局函数，直接作用于 `CollectionType`。这种方式很好地共享了函数实现，但语法略显奇怪，而且不能针对特定类型重写实现方法。

有了 protocol extensions，我们有了更牛 X 的第三种方式：`map` 可以实现在 `CollectionType` 的一个扩展（extension）中，所有遵循 `CollectionType` 的类型就会自动获得一个 `map` 实现。

以下为一个简单的 `map` 函数实现：

```swift
extension CollectionType {
    func myMap<U>(f: Self.Generator.Element -> U) -> [U] {
        var result: [U] = []
        for elt in self {
            result.append(f(elt))
        }
        return result
    }
}

[1, 2, 3, 4].myMap({ $0 * 2 })
// This produces [2, 4, 6, 8]
```

之前这只可以作为 `Array` 的扩展，因而只能在 `Array` 中使用。有了协议扩展之后，上面的实现也可以在 `Set`、`ArraySlice` 以及其他遵循 `CollectionType` 协议的类型中自动获得。

Swift protocol extensions 另一个很有意思的特性是可以对类型做出限制。举个栗子，如果你想实现一个 `max` 属性，但 `max` 并不适用于所有集合类型，只有元素可比较大小的集合才适用这个属性。没问题！只要给扩展加一个约束，要求其元素类型必须遵守 `Comparable` 协议：

```swift
extension CollectionType where Self.Generator.Element: Comparable {
    var max: Self.Generator.Element {
        var best = self[self.startIndex]
        for elt in self {
            if elt > best {
                best = elt
            }
        }
        return best
    }
}

Set([5, 4, 3, 2, 1]).max
// This produces 5

[NSObject(), NSObject()].max
// This produces an error, as NSObject is not Comparable
```

protocol extensions 有一个容易令人迷惑的地方——虽然很小但很重要——关乎 protocol extension 中方法是否会进行动态分发（dynamic dispatch）。

一个在 protocol extension 中实现的方法，可能同时也在 protocol 中声明过，或者只存在于 extension 中。只存在于 extension 中的方法，不会进行动态分发，并且也不能被重写；而在 protocol 中声明过的方法，则是动态分发的，并且可以被重写。Talk is cheap, show me the code:

```swift
protocol P {
    func a()
}

extension P {
    func a() {
        print("default implementation of A")
    }

    func b() {
        print("default implementation of B")
    }
}

struct S: P {
    func a() {
        print("specialized implementation of A")
    }

    func b() {
        print("specialized implementation of B")
    }
}

let p: P = S()
p.a()
p.b()
```

上面的代码会打印出：

```text
specialized implementation of A
default implementation of B
```

使用 protocol extensions 还可以让 Swift 的 protocol 方法成为“可选”方法。在 Swift 2 中，我们可以这样实现一个 delegate 中的可选方法：

```swift
protocol MyClassDelegate {
    func shouldDoThingOne() -> Bool
    func shouldDoThingTwo() -> Bool
}

extension MyClassDelegate {
    func shouldDoThingOne() -> Bool {
        // Thing one is harmless and should almost always be done
        return true
    }

    func shouldDoThingTwo() -> Bool {
        // Thing two is a menace and should not be done without careful consideration
        return false
    }
}
```
